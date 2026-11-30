import 'package:universal_io/io.dart' as io;
import 'dart:typed_data';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../auth/data/auth_providers.dart';
import '../../maintenance/data/maintenance_repository.dart';
import '../../maintenance/domain/maintenance_request.dart';
import '../../maintenance/domain/maintenance_charge.dart';
import '../domain/property.dart';
import '../domain/contract.dart';
import '../domain/rent_payment.dart';
import '../domain/activity_log.dart';
import '../domain/landlord_stats.dart';
import '../domain/property_owner.dart';
import '../domain/tenant_secondary_contact.dart';
import '../../agency/domain/agency_contact.dart';
import 'package:stanomer/core/utils/currency_utils.dart';
import 'package:rxdart/rxdart.dart';
import '../../../core/utils/stream_utils.dart';
import '../../../core/utils/invite_utils.dart';


enum RentStatus {
  debt,
  awaitingApproval,
  paid,
}

enum BillStatus {
  debt,
  awaitingApproval,
  waitingForLandlord,
  paid,
}

enum PropertyFinancialStatus {
  vacant,
  pendingApproval,
  invitationSent,
  negotiating,
}

class PropertyFinancialState {
  final PropertyFinancialStatus? generalStatus;
  final RentStatus? rentStatus;
  final BillStatus? billStatus;
  
  // Aggregate Metrics
  final Map<String, double> paidTotals;
  final Map<String, double> pendingTotals;
  final Map<String, double> awaitingTotals;
  final int paidCount;
  final int pendingCount;
  final int awaitingCount;

  const PropertyFinancialState({
    this.generalStatus,
    this.rentStatus,
    this.billStatus,
    this.paidTotals = const {},
    this.pendingTotals = const {},
    this.awaitingTotals = const {},
    this.paidCount = 0,
    this.pendingCount = 0,
    this.awaitingCount = 0,
  });
}

final propertyRepositoryProvider = Provider<PropertyRepository>((ref) {
  return PropertyRepository(Supabase.instance.client);
});

final propertyOwnersProvider = FutureProvider.autoDispose.family<List<PropertyOwner>, String>((ref, propertyId) async {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getPropertyOwners(propertyId);
});

final agencyContactsProvider = FutureProvider.autoDispose<List<AgencyContact>>((ref) async {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getAgencyContacts();
});

final propertiesStreamProvider = StreamProvider<List<Property>>((ref) {
  final repo = ref.watch(propertyRepositoryProvider);
  final user = ref.watch(currentUserProvider);
  
  if (user == null) return Stream.value([]);
  
  final role = ref.watch(userRoleProvider) ?? user.userMetadata?['role'] as String?;
  return repo.getPropertiesStream(userId: user.id, role: role);
});

final propertiesFutureProvider = FutureProvider<List<Property>>((ref) {
  final repo = ref.watch(propertyRepositoryProvider);
  final user = ref.watch(currentUserProvider);
  
  if (user == null) return Future.value([]);
  
  final role = ref.watch(userRoleProvider) ?? user.userMetadata?['role'] as String?;
  return repo.getProperties(role: role);
});

final agencyReferralFutureProvider = FutureProvider.autoDispose<Map<String, dynamic>?>((ref) {
  final user = ref.watch(currentUserProvider);
  if (user == null) return Future.value(null);
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getAgencyReferralInfo();
});

final propertyContractsProvider = StreamProvider.autoDispose.family<List<Contract>, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getPropertyContractsStream(propertyId);
});

final rentPaymentsProvider = StreamProvider.autoDispose.family<List<RentPayment>, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  // We trigger the generation RPC to ensure rows exist for the current view
  repo.generateRentPayments(propertyId);
  return repo.getRentPaymentsStream(propertyId);
});


final activityLogsProvider = StreamProvider.autoDispose.family<List<ActivityLog>, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getActivityLogsStream(propertyId);
});

final propertyProvider = StreamProvider.autoDispose.family<Property?, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getPropertyStream(propertyId);
});

final activeContractProvider = StreamProvider.autoDispose.family<Contract?, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getActiveContractStream(propertyId);
});

final upcomingContractProvider = StreamProvider.autoDispose.family<Contract?, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getUpcomingContractStream(propertyId);
});

/// Real-time stream of proposed_changes for a contract.
final contractProposalProvider = StreamProvider.autoDispose.family<Map<String, dynamic>?, String>((ref, contractId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getContractProposalStream(contractId);
});

final propertyFinancialStatusProvider = StreamProvider.autoDispose.family<PropertyFinancialState, String>((ref, propertyId) {
  final repo = ref.watch(propertyRepositoryProvider);
  final maintenanceRepo = ref.watch(maintenanceRepositoryProvider);
  
  // Combine contract, payments, maintenance requests, and charges streams
  return Rx.combineLatest4(
    repo.getActiveContractStream(propertyId),
    repo.getRentPaymentsStream(propertyId),
    maintenanceRepo.getMaintenanceRequestsStream(propertyId),
    maintenanceRepo.getPropertyMaintenanceChargesStream(propertyId),
    (Contract? contract, List<RentPayment> payments, List<MaintenanceRequest> maintenanceRequests, List<MaintenanceCharge> charges) {
      // Initialize counters
      final paidTotals = <String, double>{};
      final pendingTotals = <String, double>{};
      final awaitingTotals = <String, double>{};
      int paidC = 0;
      int pendingC = 0;
      int awaitingC = 0;

      final now = DateTime.now();
      final endOfCurrentMonth = DateTime(now.year, now.month + 1, 0, 23, 59, 59);

      for (var p in payments) {
        if (p.receiverType == 'included') continue;
        final cur = p.currency;
        if (p.status == 'paid') {
          paidTotals[cur] = (paidTotals[cur] ?? 0) + p.amount;
          paidC++;
        } else if (p.status == 'declared') {
          awaitingTotals[cur] = (awaitingTotals[cur] ?? 0) + p.amount;
          awaitingC++;
        } else if (p.status == 'pending' && p.amount > 0 && !p.dueDate.isAfter(endOfCurrentMonth)) {
          pendingTotals[cur] = (pendingTotals[cur] ?? 0) + p.amount;
          pendingC++;
        }
      }

      // Factor in active approved Maintenance Settlements
      for (var m in maintenanceRequests) {
        final cost = m.remainingAmount > 0 ? m.remainingAmount : m.costAmount;
        if (cost == null || cost <= 0) continue;
        final cur = m.currency ?? contract?.currency ?? (payments.isNotEmpty ? payments.first.currency : 'EUR');

        // Only approved active settlements factor into net balance debt / credit
        if (m.paymentStatus == 'pending_payment' || (m.paidBy == 'agency' && m.paymentStatus == 'pending_review')) {
          if (m.paidBy == 'tenant') {
            // Tenant paid upfront for fixture/maintenance -> Landlord reimburses / Deduct from rent (Tenant credit)
            pendingTotals[cur] = (pendingTotals[cur] ?? 0) - cost;
          } else if (m.paidBy == 'landlord') {
            // Landlord paid upfront for tenant fault -> Tenant owes / Add to rent (Tenant debt)
            pendingTotals[cur] = (pendingTotals[cur] ?? 0) + cost;
            pendingC++;
          } else if (m.paidBy == 'agency') {
            final matchingCharge = charges.where((c) => c.maintenanceRequestId == m.id).firstOrNull;
            final isTenantDebtor = matchingCharge != null && matchingCharge.debtorId != contract?.landlordId;
            if (isTenantDebtor) {
              pendingTotals[cur] = (pendingTotals[cur] ?? 0) + cost;
              pendingC++;
            }
          }
        }
      }

      final state = PropertyFinancialState(
        paidTotals: paidTotals,
        pendingTotals: pendingTotals,
        awaitingTotals: awaitingTotals,
        paidCount: paidC,
        pendingCount: pendingC,
        awaitingCount: awaitingC,
      );

      if (contract == null) {
        return PropertyFinancialState(
          generalStatus: PropertyFinancialStatus.vacant,
          paidTotals: state.paidTotals,
          pendingTotals: state.pendingTotals,
          awaitingTotals: state.awaitingTotals,
          paidCount: state.paidCount,
          pendingCount: state.pendingCount,
          awaitingCount: state.awaitingCount,
        );
      }
      if (contract.status == ContractStatus.pending) {
        return PropertyFinancialState(
          generalStatus: PropertyFinancialStatus.invitationSent,
          paidTotals: state.paidTotals,
          pendingTotals: state.pendingTotals,
          awaitingTotals: state.awaitingTotals,
          paidCount: state.paidCount,
          pendingCount: state.pendingCount,
          awaitingCount: state.awaitingCount,
        );
      }
      if (contract.status == ContractStatus.negotiating) {
        return PropertyFinancialState(
          generalStatus: PropertyFinancialStatus.negotiating,
          paidTotals: state.paidTotals,
          pendingTotals: state.pendingTotals,
          awaitingTotals: state.awaitingTotals,
          paidCount: state.paidCount,
          pendingCount: state.pendingCount,
          awaitingCount: state.awaitingCount,
        );
      }
      if (contract.status == ContractStatus.expired) {
        return PropertyFinancialState(
          generalStatus: PropertyFinancialStatus.vacant,
          paidTotals: state.paidTotals,
          pendingTotals: state.pendingTotals,
          awaitingTotals: state.awaitingTotals,
          paidCount: state.paidCount,
          pendingCount: state.pendingCount,
          awaitingCount: state.awaitingCount,
        );
      }
      if (contract.status != ContractStatus.active) {
        return PropertyFinancialState(
          generalStatus: PropertyFinancialStatus.pendingApproval,
          paidTotals: state.paidTotals,
          pendingTotals: state.pendingTotals,
          awaitingTotals: state.awaitingTotals,
          paidCount: state.paidCount,
          pendingCount: state.pendingCount,
          awaitingCount: state.awaitingCount,
        );
      }
      
      // Split payments
      final rentPayments = payments.where((p) => p.title == 'Kira').toList();
      final billPayments = payments.where((p) => p.title != 'Kira' && p.receiverType != 'included').toList();

      // Determine Rent Status (only current/past month pending payments count as debt)
      RentStatus rentS;
      if (rentPayments.any((p) => p.status == 'pending' && !p.dueDate.isAfter(endOfCurrentMonth))) {
        rentS = RentStatus.debt;
      } else if (rentPayments.any((p) => p.status == 'declared')) {
        rentS = RentStatus.awaitingApproval;
      } else {
        rentS = RentStatus.paid;
      }

      // Determine Bill Status (only current/past month pending payments count as debt)
      BillStatus billS;
      if (billPayments.any((p) => p.status == 'pending' && p.amount > 0 && !p.dueDate.isAfter(endOfCurrentMonth))) {
        billS = BillStatus.debt;
      } else if (billPayments.any((p) => p.status == 'declared')) {
        billS = BillStatus.awaitingApproval;
      } else if (billPayments.any((p) => p.status == 'pending')) {
        billS = BillStatus.waitingForLandlord;
      } else {
        billS = BillStatus.paid;
      }

      return PropertyFinancialState(
        rentStatus: rentS,
        billStatus: billS,
        paidTotals: state.paidTotals,
        pendingTotals: state.pendingTotals,
        awaitingTotals: state.awaitingTotals,
        paidCount: state.paidCount,
        pendingCount: state.pendingCount,
        awaitingCount: state.awaitingCount,
      );
    },
  );
});

final pendingInvitesForUserProvider = StreamProvider.autoDispose<List<Map<String, dynamic>>>((ref) {
  final repo = ref.watch(propertyRepositoryProvider);
  final user = ref.watch(currentUserProvider);
  
  if (user == null) return Stream.value([]);

  // Apple "Hide My Email" kullanıcıları için hem email hem user.id ile sorguluyoruz.
  // Email yoksa (nadiren null olabilir) sadece uid tabanlı sorgulama yapılır.
  final email = user.email;
  final userId = user.id;

  final contractsByEmail = email != null
      ? repo.getPendingContractsStreamForEmail(email)
      : Stream.value(<Map<String, dynamic>>[]);
  final contractsByUid = repo.getPendingContractsStreamForUserId(userId);

  final invitesByEmail = email != null
      ? repo.getPendingInvitationsStreamForEmail(email)
      : Stream.value(<Map<String, dynamic>>[]);
  final invitesByUid = repo.getPendingInvitationsStreamForUserId(userId);

  // Her iki kaynağı birleştir, id üzerinden dedupe et (Apple relay = aynı kayıt iki kez gelir)
  Stream<List<Map<String, dynamic>>> mergeAndDedupe(
    Stream<List<Map<String, dynamic>>> a,
    Stream<List<Map<String, dynamic>>> b,
  ) =>
      Rx.combineLatest2(a, b, (List<Map<String, dynamic>> listA, List<Map<String, dynamic>> listB) {
        final seen = <String>{};
        return [...listA, ...listB]
            .where((item) => seen.add(item['id'] as String))
            .toList();
      });

  final contractsStream = mergeAndDedupe(contractsByEmail, contractsByUid);
  final invitationsStream = mergeAndDedupe(invitesByEmail, invitesByUid);

  return Rx.combineLatest2(
    contractsStream,
    invitationsStream,
    (List<Map<String, dynamic>> contracts, List<Map<String, dynamic>> invites) {
      final contractTokens = contracts
          .map((c) => (c['token'] as String?) ?? '')
          .where((t) => t.isNotEmpty)
          .toSet();
      final contractIds = contracts
          .map((c) => (c['id'] as String?) ?? '')
          .where((id) => id.isNotEmpty)
          .toSet();
      final sortedInvites = [...invites]..sort((a, b) {
        final aTime = (a['created_at'] as String?) ?? '';
        final bTime = (b['created_at'] as String?) ?? '';
        return bTime.compareTo(aTime);
      });
      final seenPropertyRoles = <String>{};
      final filteredInvites = sortedInvites.where((inv) {
        final invToken = (inv['token'] as String?) ?? '';
        final invContractId = (inv['contract_id'] as String?) ?? '';
        final targetRole = (inv['target_role'] as String?) ?? 'tenant';
        if (targetRole == 'tenant' &&
            ((invToken.isNotEmpty && contractTokens.contains(invToken)) ||
                (invContractId.isNotEmpty && contractIds.contains(invContractId)))) {
          return false;
        }
        final propId = (inv['property_id'] as String?) ?? '';
        if (propId.isNotEmpty) {
          return seenPropertyRoles.add('$propId::$targetRole');
        }
        return true;
      }).toList();
      return [...contracts, ...filteredInvites];
    },
  );
});

final landlordSummaryProvider = StreamProvider.autoDispose<LandlordDashboardStats>((ref) {
  final propertiesAsync = ref.watch(propertiesStreamProvider);
  final repo = ref.watch(propertyRepositoryProvider);

  return propertiesAsync.when(
    data: (properties) {
      if (properties.isEmpty) return Stream.value(const LandlordDashboardStats());
      
      // We want to combine all properties' active contracts and current month payments
      // For simplicity in this redesign, we'll aggregate what we have from properties
      // and active contracts. Delays and Collected would ideally come from a specialized RPC.
      // Here we'll monitor all active contracts.
      
      return Rx.combineLatest2(
        Rx.combineLatest(properties.map((p) => repo.getActiveContractStream(p.id)), (List<Contract?> contracts) => contracts),
        Rx.combineLatest(properties.map((p) => repo.getRentPaymentsStream(p.id)), (List<List<RentPayment>> payments) => payments),
        (List<Contract?> contracts, List<List<RentPayment>> allPayments) {
          Map<String, double> expectedByCurrency = {};
          Map<String, double> collectedByCurrency = {};
          Map<String, double> overdueByCurrency = {};
          Map<String, Map<String, double>> collectedByType = {};
          int vacant = 0;
          int delays = 0;
          int awaitingApprovalCount = 0;
          String? latestAwaitingTitle;
          String? latestAwaitingPropertyId;
          int unenteredBillsCount = 0;
          String? latestUnenteredTitle;
          String? latestUnenteredPropertyId;
          
          final now = DateTime.now();
          final currentMonth = now.month;
          final currentYear = now.year;
          
          for (int i = 0; i < properties.length; i++) {
            final c = contracts[i];
            final payments = allPayments[i];
            
            if (c == null || c.status == ContractStatus.expired) {
              vacant++;
            } else {
              expectedByCurrency = CurrencyUtils.addToMap(expectedByCurrency, c.monthlyRent, c.currency);
            }

            // Calculations based on payments
            for (final p in payments) {
              // 1. Calculate Overdue
              if (p.status != 'paid' && p.dueDate.isBefore(now)) {
                overdueByCurrency = CurrencyUtils.addToMap(overdueByCurrency, p.amount, p.currency);
              }

              // 2. Awaiting Approval
              if (p.status == 'declared') {
                awaitingApprovalCount++;
                latestAwaitingTitle ??= '${properties[i].name} — ${p.title}';
                latestAwaitingPropertyId ??= properties[i].id;
              }

              // 3. Collected for this month
              if (p.status == 'paid' && 
                  p.paidAt != null && 
                  p.paidAt!.year == currentYear && 
                  p.paidAt!.month == currentMonth) {
                
                collectedByCurrency = CurrencyUtils.addToMap(collectedByCurrency, p.amount, p.currency);
                
                // Track by type
                final type = p.title;
                final typeMap = Map<String, double>.from(collectedByType[type] ?? {});
                collectedByType[type] = CurrencyUtils.addToMap(typeMap, p.amount, p.currency);
              }

              // 4. Unentered bills
              if ((p.receiverType == 'owner' || p.receiverType == 'included') &&
                  p.title != 'Kira' &&
                  p.amount == 0 &&
                  p.status != 'paid' &&
                  p.status != 'declared') {
                unenteredBillsCount++;
                latestUnenteredTitle ??= '${properties[i].name} — ${p.title}';
                latestUnenteredPropertyId ??= properties[i].id;
              }
            }
            
            // Count as delay
            final rentOverdue = payments.any((p) => p.title == 'Kira' && p.status == 'pending' && p.dueDate.isBefore(now));
            final billOverdue = payments.any((p) => p.title != 'Kira' && p.status == 'pending' && p.invoiceUrl != null && p.dueDate.isBefore(now));
            if (rentOverdue || billOverdue) delays++;
          }
          
          return LandlordDashboardStats(
            expectedByCurrency: expectedByCurrency,
            collectedByCurrency: collectedByCurrency,
            overdueByCurrency: overdueByCurrency,
            collectedByType: collectedByType,
            delaysCount: delays,
            vacantCount: vacant,
            totalProperties: properties.length,
            awaitingApprovalCount: awaitingApprovalCount,
            latestAwaitingTitle: latestAwaitingTitle,
            latestAwaitingPropertyId: latestAwaitingPropertyId,
            unenteredBillsCount: unenteredBillsCount,
            latestUnenteredTitle: latestUnenteredTitle,
            latestUnenteredPropertyId: latestUnenteredPropertyId,
          );
        },
      );
    },
    loading: () => Stream.value(const LandlordDashboardStats()),
    error: (e, _) => Stream.value(const LandlordDashboardStats()),
  );
});

final profileProvider = StreamProvider.autoDispose.family<Map<String, dynamic>?, String>((ref, userId) {
  final repo = ref.watch(propertyRepositoryProvider);
  return repo.getProfileStream(userId);
});

class InviteException implements Exception {
  final String key;
  const InviteException(this.key);

  @override
  String toString() => key;
}

class PropertyRepository {
  final SupabaseClient _client;

  PropertyRepository(this._client);

  /// Expose the Supabase client for derived repositories (e.g. AgencyRepository)
  SupabaseClient get client => _client;

  Future<List<Property>> getProperties({String? role, String? agencyId}) async {
    final user = _client.auth.currentUser;
    if (user == null) return [];

    try {
      var query = _client.from('properties_with_names').select();
      
      if (role == 'landlord') {
        List<String> coOwnedIds = [];
        if (user.email != null && user.email!.isNotEmpty) {
          try {
            final coOwnedPropsRes = await _client
                .from('property_owners')
                .select('property_id')
                .eq('email', user.email!.toLowerCase());
            coOwnedIds = (coOwnedPropsRes as List)
                .map((r) => r['property_id'] as String?)
                .whereType<String>()
                .toList();
          } catch (_) {}
        }
        if (coOwnedIds.isNotEmpty) {
          query = query.or('landlord_id.eq.${user.id},id.in.(${coOwnedIds.join(',')})');
        } else {
          query = query.eq('landlord_id', user.id);
        }
      } else if (role == 'tenant') {
        query = query.eq('tenant_id', user.id);
      } else if (role == 'agency') {
        // Agency: fetch all properties where agency_id = current user
        query = query.eq('agency_id', agencyId ?? user.id);
      } else {
        query = query.or('landlord_id.eq.${user.id},tenant_id.eq.${user.id}');
      }

      final response = await query.order('created_at');
      
      print('DEBUG [Future]: Data received: $response');
      final data = response as List;
      final properties = data.map((json) => Property.fromJson(json as Map<String, dynamic>)).toList();
      
      // Deduplicate by ID
      final seen = <String>{};
      return properties.where((p) => seen.add(p.id)).toList();
    } catch (e) {
      print('DEBUG [Future] Error: $e');
      rethrow;
    }
  }

  Stream<Property?> getPropertyStream(String id) {
    return resilientStream(
      () => _client
          .from('properties')
          .stream(primaryKey: ['id'])
          .eq('id', id)
          .cast<dynamic>()
          .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
          .map((rows) => rows.isEmpty ? null : Property.fromJson(rows.first)),
      debugName: 'getPropertyStream($id)',
    );
  }

  Stream<List<Property>> getPropertiesStream({required String userId, String? role}) {
    if (role != null) {
      print('DEBUG [Stream]: Filtered stream started for user $userId (role: $role)');
    } else {
      print('DEBUG [Stream]: Inclusive stream started for user $userId');
    }

    return resilientStream(
      () {
        final query = _client.from('properties').stream(primaryKey: ['id']);
        final filteredQuery = (role == 'landlord') 
            ? query.eq('landlord_id', userId)
            : (role == 'tenant') 
                ? query.eq('tenant_id', userId)
                : (role == 'agency')
                    ? query.eq('agency_id', userId)
                    : query;

        return filteredQuery
            .order('created_at')
            .cast<dynamic>()
            .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
            .map((data) {
          try {
            final properties = data.map((json) => Property.fromJson(json as Map<String, dynamic>)).toList();
            final seen = <String>{};
            return properties.where((p) => seen.add(p.id)).toList();
          } catch (e) {
            print('DEBUG: Property Mapping Error: $e');
            throw Exception('Data mapping error: $e');
          }
        });
      },
      debugName: 'getPropertiesStream($userId, $role)',
    );
  }

  Stream<Map<String, dynamic>?> getProfileStream(String userId) {
    return resilientStream(
      () => _client
          .from('profiles')
          .stream(primaryKey: ['id'])
          .eq('id', userId)
          .map((rows) => rows.isEmpty ? null : rows.first),
      debugName: 'getProfileStream($userId)',
    );
  }

  Future<Property> createProperty({
    required String address,
    required String name,
    String? city,
    required double defaultMonthlyRent,
    double? defaultDepositAmount,
    required String currency,
    required String defaultDepositCurrency,
    int defaultDueDay = 1,
    TaxType taxType = TaxType.included,
    required List<ExpenseItem> expensesTemplate,
    String? landlordName,
    String? landlordPhone,
    String? landlordEmail,
    // Detailed Property Parameters
    bool isDetailed = false,
    String? propertyType,
    String? unitNumber,
    String? roomCount,
    double? areaSqm,
    String? floor,
    int? totalFloors,
    String? furnishing,
    String? heatingType,
    List<String> amenities = const [],
    String? description,
    List<PropertyOwner>? owners,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    final profile = await _client.from('profiles').select('role').eq('id', user.id).maybeSingle();
    final String? roleFromProfile = profile?['role'] as String?;
    final String? roleFromMeta = user.userMetadata?['role'] as String?;
    final isAgency = roleFromProfile == 'agency' || roleFromMeta == 'agency';

    final Map<String, dynamic> insertPayload = {
      'title': name,
      'name': name,
      'address': address,
      'city': city,
      'default_monthly_rent': defaultMonthlyRent,
      'default_deposit_amount': defaultDepositAmount,
      'currency': currency,
      'default_deposit_currency': defaultDepositCurrency,
      'default_due_day': defaultDueDay,
      'tax_type': taxType.name,
      'expenses_template': expensesTemplate.map((e) => e.toJson()).toList(),
      'is_detailed': isDetailed,
      'property_type': propertyType,
      'unit_number': unitNumber,
      'room_count': roomCount,
      'area_sqm': areaSqm,
      'floor': floor,
      'total_floors': totalFloors,
      'furnishing': furnishing,
      'heating_type': heatingType,
      'amenities': amenities,
      'description': description,
    };

    String? effLandlordName = landlordName;
    String? effLandlordPhone = landlordPhone;
    String? effLandlordEmail = landlordEmail;

    if (owners != null && owners.isNotEmpty) {
      final primary = owners.firstWhere((o) => o.isPrimary, orElse: () => owners.first);
      effLandlordName = primary.displayName;
      effLandlordPhone = primary.phone;
      effLandlordEmail = primary.email;
    }

    if (isAgency) {
      insertPayload['landlord_id'] = null;
      insertPayload['agency_id'] = user.id;
      insertPayload['landlord_name'] = effLandlordName;
      insertPayload['landlord_phone'] = effLandlordPhone;
      insertPayload['landlord_email'] = effLandlordEmail;
    } else {
      insertPayload['landlord_id'] = user.id;
    }

    final res = await _client.from('properties').insert(insertPayload).select().single();
    final createdProp = Property.fromJson(res);

    if (owners != null && owners.isNotEmpty) {
      await savePropertyOwners(createdProp.id, owners);
    } else if (isAgency) {
      await createLandlordOwnershipInvite(
        propertyId: createdProp.id,
        landlordEmail: effLandlordEmail,
        landlordName: effLandlordName,
        landlordPhone: effLandlordPhone,
      );
    }

    return createdProp;
  }

  /// Creates a landlord ownership invitation token & record for an agency-managed property
  Future<String> createLandlordOwnershipInvite({
    required String propertyId,
    String? landlordEmail,
    String? landlordName,
    String? landlordPhone,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    final token = 'landlord_${DateTime.now().millisecondsSinceEpoch}_${Random().nextInt(99999)}';

    final emailToUse = (landlordEmail != null && landlordEmail.trim().isNotEmpty) ? landlordEmail.trim().toLowerCase() : null;

    // Idempotent: reuse existing pending landlord invite for the same email to prevent duplicate invites
    if (emailToUse != null) {
      final existing = await _client
          .from('invitations')
          .select('id, token')
          .eq('property_id', propertyId)
          .eq('target_role', 'landlord')
          .eq('status', 'pending')
          .ilike('invitee_email', emailToUse)
          .order('created_at', ascending: false)
          .limit(1)
          .maybeSingle();

      if (existing != null && existing['token'] != null) {
        return existing['token'] as String;
      }
    }

    await _client.from('invitations').insert({
      'property_id': propertyId,
      'inviter_id': user.id,
      'agency_id': user.id,
      'inviter_name': user.userMetadata?['full_name'] ?? 'Agency',
      'invitee_email': emailToUse,
      'token': token,
      'target_role': 'landlord',
      'status': 'pending',
      'expires_at': DateTime.now().add(const Duration(days: 30)).toIso8601String(),
    });

    if (emailToUse != null) {
      try {
        final landlordProfile = await _client
            .from('profiles')
            .select('id')
            .eq('email', emailToUse)
            .maybeSingle();

        if (landlordProfile != null) {
          final property = await _client
              .from('properties')
              .select('name, address, title')
              .eq('id', propertyId)
              .maybeSingle();

          final propName = property?['name'] ?? property?['title'] ?? property?['address'] ?? 'bir mülk';

          await _createNotification(
            userId: landlordProfile['id'] as String,
            title: 'Ev Sahibi Yönetim Daveti',
            body: '$propName mülkünün yönetimi için bir acente daveti aldınız.',
            type: 'contract',
            relatedId: token,
          );
        }
      } catch (e) {
        debugPrint('Silent notification creation error for landlord invite: $e');
      }
    }

    return token;
  }

  /// Fetches latest landlord ownership invitation token for a property
  Future<String?> getLandlordOwnershipInviteToken(String propertyId) async {
    try {
      final res = await _client
          .from('invitations')
          .select('token')
          .eq('property_id', propertyId)
          .eq('target_role', 'landlord')
          .eq('status', 'pending')
          .order('created_at', ascending: false)
          .maybeSingle();

      return res?['token'] as String?;
    } catch (_) {
      return null;
    }
  }

  /// Fetches all landlord invitations for a property
  Future<List<Map<String, dynamic>>> getLandlordInvitationsForProperty(String propertyId) async {
    try {
      final res = await _client
          .from('invitations')
          .select('id, token, invitee_email, status, target_role, created_at')
          .eq('property_id', propertyId)
          .eq('target_role', 'landlord')
          .order('created_at', ascending: false);

      return List<Map<String, dynamic>>.from(res);
    } catch (e) {
      debugPrint('Error fetching landlord invitations for property: $e');
      return [];
    }
  }

  /// Streams all landlord invitations for a property
  Stream<List<Map<String, dynamic>>> getLandlordInvitationsStreamForProperty(String propertyId) {
    return resilientStream(
      () => _client
          .from('invitations')
          .stream(primaryKey: ['id'])
          .eq('property_id', propertyId),
      debugName: 'getLandlordInvitationsStreamForProperty($propertyId)',
    );
  }

  /// Fetches or creates a landlord ownership invitation token for an agency-managed property
  Future<String> getOrCreateLandlordOwnershipInviteToken(Property property) async {
    final existingToken = await getLandlordOwnershipInviteToken(property.id);
    if (existingToken != null && existingToken.isNotEmpty) {
      return existingToken;
    }
    final hasLandlordEmail = property.landlordEmail != null && property.landlordEmail!.trim().isNotEmpty;
    if (property.landlordId != null && property.landlordId!.isNotEmpty && hasLandlordEmail) {
      return 'CLAIMED';
    }
    return await createLandlordOwnershipInvite(
      propertyId: property.id,
      landlordEmail: property.landlordEmail,
      landlordName: property.landlordName,
      landlordPhone: property.landlordPhone,
    );
  }

  /// Claims landlord ownership for a property using invitation token
  Future<bool> claimLandlordOwnership({required String token}) async {
    try {
      final res = await _client.rpc('claim_landlord_ownership', params: {'p_token': token});
      if (res is Map && res['success'] == true) {
        final propertyId = res['property_id'] as String?;
        if (propertyId != null) {
          try {
            await _logActivity(propertyId, 'landlord_ownership_claimed', {
              'token': token,
            });
            final agencyId = await _getAgencyId(propertyId);
            if (agencyId != null) {
              await _createNotification(
                userId: agencyId,
                title: 'Ev Sahibi Mülkü Üstlendi',
                body: 'Ev sahibi yönetim davetini kabul etti ve mülk yönetimini üstlendi.',
                type: 'contract',
                relatedId: propertyId,
              );
            }
          } catch (logErr) {
            debugPrint('Silent error logging ownership claim: $logErr');
          }
        }
        return true;
      }
      return false;
    } catch (e) {
      print('Error claiming landlord ownership: $e');
      return false;
    }
  }

  /// Reassigns/changes landlord for a property and generates a new ownership invitation token
  Future<String> changePropertyLandlord({
    required String propertyId,
    required String newLandlordEmail,
    required String newLandlordName,
    String? newLandlordPhone,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    await _client.from('properties').update({
      'landlord_id': null,
      'landlord_name': newLandlordName,
      'landlord_email': newLandlordEmail,
      'landlord_phone': newLandlordPhone,
    }).eq('id', propertyId);

    // Cancel old pending landlord invites
    await _client
        .from('invitations')
        .update({'status': 'cancelled'})
        .eq('property_id', propertyId)
        .eq('target_role', 'landlord')
        .eq('status', 'pending');

    return await createLandlordOwnershipInvite(
      propertyId: propertyId,
      landlordEmail: newLandlordEmail,
      landlordName: newLandlordName,
      landlordPhone: newLandlordPhone,
    );
  }

  /// Direct offline confirmation for landlord ownership by agency (bypassing email accept)
  Future<bool> confirmLandlordDirectly({
    required String propertyId,
    required String token,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    try {
      // 1. First try calling the RPC confirm_landlord_offline (SECURITY DEFINER, bypasses RLS)
      try {
        final Map<String, dynamic> params = {'p_property_id': propertyId};
        if (token.isNotEmpty) {
          params['p_token'] = token;
        }
        final res = await _client.rpc('confirm_landlord_offline', params: params);
        if (res is Map && res['success'] == true) {
          return true;
        } else if (res is Map && res['message'] != null) {
          debugPrint('confirm_landlord_offline RPC returned error: ${res['message']}');
        }
      } catch (rpcError) {
        debugPrint('confirm_landlord_offline RPC call failed, trying direct update: $rpcError');
      }

      // 2. Direct update fallback
      if (token.isNotEmpty) {
        await _client.from('invitations').update({
          'status': 'accepted',
        }).eq('token', token);
      } else {
        await _client.from('invitations').update({
          'status': 'accepted',
        }).eq('property_id', propertyId).eq('target_role', 'landlord').eq('status', 'pending');
      }

      try {
        await _logActivity(propertyId, 'landlord_confirmed_offline', {
          'token': token,
          'confirmed_by': user.id,
        });
      } catch (_) {}

      return true;
    } catch (e) {
      debugPrint('Error confirming landlord directly: $e');
      rethrow;
    }
  }

  Future<List<PropertyOwner>> getPropertyOwners(String propertyId) async {
    try {
      final res = await _client
          .from('property_owners')
          .select()
          .eq('property_id', propertyId)
          .order('is_primary', ascending: false)
          .order('created_at', ascending: true);

      return (res as List)
          .map((json) => PropertyOwner.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      debugPrint('Error getting property owners: $e');
      return [];
    }
  }

  Future<void> savePropertyOwners(String propertyId, List<PropertyOwner> owners) async {
    if (owners.isEmpty) return;

    try {
      await _client.from('property_owners').delete().eq('property_id', propertyId);

      final insertPayload = owners
          .map((o) => o.copyWith(propertyId: propertyId).toJson(excludeId: true))
          .toList();
      await _client.from('property_owners').insert(insertPayload);

      final primary = owners.firstWhere((o) => o.isPrimary, orElse: () => owners.first);
      await _client.from('properties').update({
        'landlord_name': primary.displayName,
        'landlord_phone': primary.phone,
        'landlord_email': primary.email,
      }).eq('id', propertyId);

      for (final owner in owners) {
        if (owner.email != null && owner.email!.trim().isNotEmpty) {
          try {
            await createLandlordOwnershipInvite(
              propertyId: propertyId,
              landlordEmail: owner.email!.trim(),
              landlordName: owner.displayName,
              landlordPhone: owner.phone,
            );
          } catch (e) {
            debugPrint('Error creating invite for co-owner: $e');
          }
        }
      }

      try {
        await _logActivity(propertyId, 'property_owners_updated', {
          'owner_count': owners.length,
          'primary_owner': primary.displayName,
        });
      } catch (_) {}
    } catch (e) {
      debugPrint('Error saving property owners: $e');
      rethrow;
    }
  }

  Future<String> uploadOwnerDocument({
    required String propertyId,
    required String fileName,
    required Uint8List bytes,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    String cleanFileName = fileName.replaceAll(RegExp(r'[^a-zA-Z0-9.\-_]'), '').trim();
    if (cleanFileName.isEmpty) cleanFileName = 'document.pdf';

    final path = 'owners/$propertyId/${DateTime.now().millisecondsSinceEpoch}_$cleanFileName';

    String contentType = 'application/pdf';
    if (cleanFileName.toLowerCase().endsWith('.jpg') || cleanFileName.toLowerCase().endsWith('.jpeg')) {
      contentType = 'image/jpeg';
    } else if (cleanFileName.toLowerCase().endsWith('.png')) {
      contentType = 'image/png';
    }

    try {
      await _client.storage.from('rent-receipts').uploadBinary(
        path,
        bytes,
        fileOptions: FileOptions(contentType: contentType),
      );
      return _client.storage.from('rent-receipts').getPublicUrl(path);
    } catch (_) {
      try {
        await _client.storage.from('documents').uploadBinary(
          path,
          bytes,
          fileOptions: FileOptions(contentType: contentType),
        );
        return _client.storage.from('documents').getPublicUrl(path);
      } catch (e) {
        debugPrint('Fallback document upload error: $e');
        rethrow;
      }
    }
  }

  Future<String> uploadTenantDocument({
    required String propertyId,
    required String fileName,
    required Uint8List bytes,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    String cleanFileName = fileName.replaceAll(RegExp(r'[^a-zA-Z0-9.\-_]'), '').trim();
    if (cleanFileName.isEmpty) cleanFileName = 'id_document.pdf';

    final path = 'tenants/$propertyId/${DateTime.now().millisecondsSinceEpoch}_$cleanFileName';

    String contentType = 'application/pdf';
    if (cleanFileName.toLowerCase().endsWith('.jpg') || cleanFileName.toLowerCase().endsWith('.jpeg')) {
      contentType = 'image/jpeg';
    } else if (cleanFileName.toLowerCase().endsWith('.png')) {
      contentType = 'image/png';
    }

    try {
      await _client.storage.from('rent-receipts').uploadBinary(
        path,
        bytes,
        fileOptions: FileOptions(contentType: contentType),
      );
      return _client.storage.from('rent-receipts').getPublicUrl(path);
    } catch (_) {
      try {
        await _client.storage.from('documents').uploadBinary(
          path,
          bytes,
          fileOptions: FileOptions(contentType: contentType),
        );
        return _client.storage.from('documents').getPublicUrl(path);
      } catch (e) {
        debugPrint('Fallback tenant document upload error: $e');
        rethrow;
      }
    }
  }

  Future<void> updateProperty(Property property) async {
    await _client.from('properties').update({
      'title': property.name,
      'name': property.name,
      'address': property.address,
      'city': property.city,
      'default_monthly_rent': property.defaultMonthlyRent,
      'default_deposit_amount': property.defaultDepositAmount,
      'currency': property.currency,
      'default_deposit_currency': property.defaultDepositCurrency,
      'default_due_day': property.defaultDueDay,
      'tax_type': property.taxType.name,
      'expenses_template': property.expensesTemplate.map((e) => e.toJson()).toList(),
      'is_detailed': property.isDetailed,
      'property_type': property.propertyType,
      'unit_number': property.unitNumber,
      'room_count': property.roomCount,
      'area_sqm': property.areaSqm,
      'floor': property.floor,
      'total_floors': property.totalFloors,
      'furnishing': property.furnishing,
      'heating_type': property.heatingType,
      'amenities': property.amenities,
      'description': property.description,
      'landlord_name': property.landlordName,
      'landlord_phone': property.landlordPhone,
      'landlord_email': property.landlordEmail,
    }).eq('id', property.id);
  }

  Future<String> uploadContract(String fileName, {String? filePath, Uint8List? bytes}) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    // Sanitize filename: remove weird characters and provide fallback
    String cleanFileName = fileName.replaceAll(RegExp(r'[^a-zA-Z0-9.\-_]'), '').trim();
    if (cleanFileName.isEmpty) cleanFileName = 'contract';
    
    final path = '${user.id}/${DateTime.now().millisecondsSinceEpoch}_$cleanFileName';
    
    // Determine content type from extension for better storage handling
    String contentType = 'application/octet-stream';
    if (cleanFileName.toLowerCase().endsWith('.pdf')) contentType = 'application/pdf';
    else if (cleanFileName.toLowerCase().endsWith('.jpg') || cleanFileName.toLowerCase().endsWith('.jpeg')) contentType = 'image/jpeg';
    else if (cleanFileName.toLowerCase().endsWith('.png')) contentType = 'image/png';

    if (bytes != null) {
      // Use uploadBinary which is specifically for raw bytes on Web/Native
      await _client.storage.from('contracts').uploadBinary(
        path, 
        bytes,
        fileOptions: FileOptions(contentType: contentType),
      );
    } else if (filePath != null) {
      await _client.storage.from('contracts').upload(
        path, 
        io.File(filePath),
        fileOptions: FileOptions(contentType: contentType),
      );
    } else {
      throw Exception('Missing file data (either path or bytes must be provided)');
    }

    return _client.storage.from('contracts').getPublicUrl(path);
  }

  Future<String> uploadReceipt(String fileName, {String? filePath, Uint8List? bytes}) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    String cleanFileName = fileName.replaceAll(RegExp(r'[^a-zA-Z0-9.\-_]'), '').trim();
    if (cleanFileName.isEmpty) cleanFileName = 'receipt';
    
    final path = '${user.id}/${DateTime.now().millisecondsSinceEpoch}_$cleanFileName';
    
    String contentType = 'application/octet-stream';
    if (cleanFileName.toLowerCase().endsWith('.pdf')) contentType = 'application/pdf';
    else if (cleanFileName.toLowerCase().endsWith('.jpg') || cleanFileName.toLowerCase().endsWith('.jpeg')) contentType = 'image/jpeg';
    else if (cleanFileName.toLowerCase().endsWith('.png')) contentType = 'image/png';

    if (bytes != null) {
      await _client.storage.from('rent-receipts').uploadBinary(
        path, 
        bytes,
        fileOptions: FileOptions(contentType: contentType),
      );
    } else if (filePath != null) {
      await _client.storage.from('rent-receipts').upload(
        path, 
        io.File(filePath),
        fileOptions: FileOptions(contentType: contentType),
      );
    } else {
      throw Exception('Missing file data');
    }

    return _client.storage.from('rent-receipts').getPublicUrl(path);
  }

  Future<void> deleteProperty(String id) async {
    await _client.from('properties').delete().eq('id', id);
  }



  Stream<List<Contract>> getPropertyContractsStream(String propertyId) {
    return resilientStream(
      () => _client
          .from('contracts')
          .stream(primaryKey: ['id'])
          .eq('property_id', propertyId)
          .order('created_at')
          .map((data) {
        return data.map((json) => Contract.fromJson(json as Map<String, dynamic>)).toList();
      }),
      debugName: 'getPropertyContractsStream($propertyId)',
    );
  }

  Future<void> cancelInvite(String id) async {
    // 1. Get property ID first (mandatory legacy info)
    final contractData = await _client.from('contracts').select('property_id').eq('id', id).maybeSingle();
    final propertyId = contractData?['property_id'];

    // 2. Perform deletions and property reset in parallel for speed
    await Future.wait([
      // Delete from invitations
      _client.from('invitations').delete().eq('id', id),
      // Delete from contracts
      _client.from('contracts').delete().eq('id', id).inFilter('status', ['pending', 'negotiating']),
      // Reset property to Vacant state if we have the ID
      if (propertyId != null)
        _client.from('properties').update({
          'tenant_id': null,
        }).eq('id', propertyId),
    ]);
  }

  Future<Map<String, dynamic>> getInviteByToken(String rawToken) async {
    final token = extractToken(rawToken);
    if (token.isEmpty) {
      throw const InviteException('invalidInviteToken');
    }

    try {
      final currentUser = _client.auth.currentUser;

      // 1) Try RPC get_invite_details (SECURITY DEFINER, bypasses RLS filters)
      try {
        final rpcResult = await _client.rpc('get_invite_details', params: {
          'p_token': token,
        });

        if (rpcResult != null && rpcResult is Map<String, dynamic>) {
          final targetRole = rpcResult['target_role'] as String? ?? 'tenant';
          final inviteType = rpcResult['type'] as String? ?? 'contract';

          if (targetRole == 'landlord' || inviteType == 'landlord_ownership') {
            return {
              ...rpcResult,
              'type': 'landlord_ownership',
            };
          }

          // If get_invite_details returned an 'invitation' row without 'active_contract',
          // resolve its linked contract by contract_id, token, or property_id so InvitationAcceptScreen never sees _contract == null
          Map<String, dynamic> enrichedRpc = Map<String, dynamic>.from(rpcResult);
          String resolvedType = inviteType;
          if (resolvedType == 'invitation' && enrichedRpc['active_contract'] == null) {
            try {
              Map<String, dynamic>? linkedContract;
              final linkedContractId = enrichedRpc['contract_id'] as String?;
              if (linkedContractId != null && linkedContractId.isNotEmpty) {
                linkedContract = await _client
                    .from('contracts')
                    .select('*, properties(*)')
                    .eq('id', linkedContractId)
                    .maybeSingle();
              }
              linkedContract ??= await _client
                  .from('contracts')
                  .select('*, properties(*)')
                  .eq('token', token)
                  .maybeSingle();
              final propId = enrichedRpc['property_id'] as String?;
              if (linkedContract == null && propId != null) {
                linkedContract = await _client
                    .from('contracts')
                    .select('*, properties(*)')
                    .eq('property_id', propId)
                    .inFilter('status', ['pending', 'negotiating', 'active'])
                    .order('created_at', ascending: false)
                    .limit(1)
                    .maybeSingle();
              }
              if (linkedContract != null) {
                enrichedRpc = {
                  ...linkedContract,
                  'active_contract': linkedContract,
                  'properties': linkedContract['properties'] ?? enrichedRpc['properties'],
                };
                resolvedType = 'contract';
              }
            } catch (e) {
              print('DEBUG [getInviteByToken]: Could not enrich invitation with contract: $e');
            }
          }

          final contractTenantId = enrichedRpc['tenant_id'] as String?;
          if (contractTenantId != null && currentUser != null && contractTenantId != currentUser.id) {
            throw const InviteException('inviteAlreadyClaimed');
          }

          return {
            ...enrichedRpc,
            'tenant_id': currentUser?.id ?? enrichedRpc['tenant_id'],
            'type': resolvedType,
          };
        }
      } catch (rpcErr) {
        print('DEBUG [getInviteByToken]: RPC get_invite_details fallback: $rpcErr');
      }

      // 2) Pre-claim contract if unassigned so RLS allows reading it
      if (currentUser != null) {
        try {
          await _client
              .from('contracts')
              .update({'tenant_id': currentUser.id})
              .eq('token', token)
              .isFilter('tenant_id', null)
              .inFilter('status', ['pending', 'negotiating', 'active']);
        } catch (e) {
          print('DEBUG [getInviteByToken]: tenant_id pre-claim failed silently: $e');
        }
      }

      final contractResponse = await _client
          .from('contracts')
          .select('*, properties(*)')
          .eq('token', token)
          .maybeSingle();

      if (contractResponse != null) {
        final currentTenantId = contractResponse['tenant_id'] as String?;

        if (currentTenantId != null && currentUser != null && currentTenantId != currentUser.id) {
          throw const InviteException('inviteAlreadyClaimed');
        }

        return {
          ...contractResponse,
          'tenant_id': currentUser?.id ?? currentTenantId,
          'type': 'contract',
        };
      }

      final inviteResponse = await _client
          .from('invitations')
          .select('*, properties(*)')
          .eq('token', token)
          .maybeSingle();

      if (inviteResponse != null) {
        final targetRole = inviteResponse['target_role'] as String? ?? 'tenant';

        if (targetRole == 'landlord') {
          return {
            ...inviteResponse,
            'type': 'landlord_ownership',
          };
        }

        final inviteStatus = inviteResponse['status'] as String?;
        if (inviteStatus != null && inviteStatus != 'pending') {
          throw const InviteException('inviteAlreadyClaimed');
        }

        // Also resolve linked contract for direct invitation fallback
        Map<String, dynamic>? linkedContract;
        try {
          final linkedContractId = inviteResponse['contract_id'] as String?;
          if (linkedContractId != null && linkedContractId.isNotEmpty) {
            linkedContract = await _client
                .from('contracts')
                .select('*, properties(*)')
                .eq('id', linkedContractId)
                .maybeSingle();
          }
          final propId = inviteResponse['property_id'] as String?;
          if (linkedContract == null && propId != null) {
            linkedContract = await _client
                .from('contracts')
                .select('*, properties(*)')
                .eq('property_id', propId)
                .inFilter('status', ['pending', 'negotiating', 'active'])
                .order('created_at', ascending: false)
                .limit(1)
                .maybeSingle();
          }
        } catch (_) {}

        if (linkedContract != null) {
          return {
            ...linkedContract,
            'active_contract': linkedContract,
            'properties': linkedContract['properties'] ?? inviteResponse['properties'],
            'type': 'contract',
          };
        }

        return {
          ...inviteResponse,
          'type': 'invitation',
        };
      }

      throw const InviteException('inviteNotFound');
    } catch (e) {
      rethrow;
    }
  }


  Future<void> acceptInvite(String token) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    try {
      print('DEBUG: Calling accept_invitation RPC with token $token');

      // Find property_id from token before it's deleted/consumed
      final invite = await _client.from('invitations').select('property_id').eq('token', token).maybeSingle();

      // Call the secure database function
      await _client.rpc('accept_invitation', params: {
        'p_invite_token': token,
      });
      
      if (invite != null) {
        final propertyId = invite['property_id'] as String;
        await _notifyPropertyManagers(
          propertyId: propertyId,
          title: 'Invitation Accepted',
          body: 'A tenant has accepted the invitation for your property.',
          type: 'contract',
          relatedId: propertyId,
        );

        try {
          await _logActivity(propertyId, 'invitation_accepted', {
            'token': token,
          });
        } catch (_) {}
      }

      print('DEBUG: Successfully accepted invitation via RPC');
    } catch (e) {
      print('DEBUG ERROR [acceptInvite]: $e');
      rethrow;
    }
  }

  Future<List<Map<String, dynamic>>> getPendingInvitationsForEmail(String email) async {
    final response = await _client
        .from('invitations')
        .select('*, properties(*)')
        .eq('invitee_email', email)
        .eq('status', 'pending');
    
    final list = response as List;
    return list.map((item) => {
      ...item as Map<String, dynamic>,
      'type': 'invitation',
    }).toList();
  }

  Future<void> declineInvite(String token) async {
    await _client.from('contracts').update({
      'status': 'declined',
    }).eq('token', token);
  }

  // Contract Methods

  Future<Contract> createContract({
    required String propertyId,
    String? inviteeEmail,
    required double monthlyRent,
    double? depositAmount,
    required String currency,
    required String depositCurrency,
    required int dueDay,
    required DateTime startDate,
    required DateTime endDate,
    TaxType taxType = TaxType.included,
    required List<ExpenseItem> expensesConfig,
    String? inviterName,
    String? contractUrl,
    String? tenantName,
    String? tenantIdNumber,
    String? tenantPhone,
    String? tenantNotes,
    String? tenantIdDocumentUrl,
    List<TenantSecondaryContact>? tenantSecondaryContacts,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    final token = DateTime.now().millisecondsSinceEpoch.toString(); 

    final propRes = await _client.from('properties').select('landlord_id, agency_id').eq('id', propertyId).maybeSingle();
    final propLandlordId = propRes?['landlord_id'] as String?;
    final propAgencyId = propRes?['agency_id'] as String?;

    final Map<String, dynamic> insertPayload = {
      'property_id': propertyId,
      'landlord_id': propLandlordId ?? user.id,
      'inviter_name': inviterName,
      'invitee_email': (inviteeEmail != null && inviteeEmail.trim().isNotEmpty) ? inviteeEmail.trim().toLowerCase() : null,
      'monthly_rent': monthlyRent,
      'deposit_amount': depositAmount,
      'currency': currency,
      'deposit_currency': depositCurrency,
      'due_day': dueDay,
      'start_date': startDate.toIso8601String(),
      'end_date': endDate.toIso8601String(),
      'tax_type': taxType.name,
      'expenses_config': expensesConfig.map((e) => e.toJson()).toList(),
      'contract_url': contractUrl,
      'token': token,
      'status': 'pending',
    };

    if (tenantName != null && tenantName.trim().isNotEmpty) {
      insertPayload['tenant_name'] = tenantName.trim();
    }
    if (tenantIdNumber != null && tenantIdNumber.trim().isNotEmpty) {
      insertPayload['tenant_id_number'] = tenantIdNumber.trim();
    }
    if (tenantPhone != null && tenantPhone.trim().isNotEmpty) {
      insertPayload['tenant_phone'] = tenantPhone.trim();
    }
    if (tenantNotes != null && tenantNotes.trim().isNotEmpty) {
      insertPayload['tenant_notes'] = tenantNotes.trim();
    }
    if (tenantIdDocumentUrl != null && tenantIdDocumentUrl.trim().isNotEmpty) {
      insertPayload['tenant_id_document_url'] = tenantIdDocumentUrl.trim();
    }
    if (tenantSecondaryContacts != null && tenantSecondaryContacts.isNotEmpty) {
      insertPayload['tenant_secondary_contacts'] = tenantSecondaryContacts.map((c) => c.toJson()).toList();
    }

    final profile = await _client.from('profiles').select('role').eq('id', user.id).maybeSingle();
    final userRole = profile?['role'] as String?;

    if (userRole == 'agency' || propAgencyId != null) {
      insertPayload['agency_id'] = propAgencyId ?? user.id;
    }

    final data = await _client.from('contracts').insert(insertPayload).select().single();

    if (tenantName != null && tenantName.trim().isNotEmpty) {
      try {
        await _client.from('properties').update({'tenant_name': tenantName.trim()}).eq('id', propertyId);
      } catch (e) {
        debugPrint('Silent update property tenant_name failure: $e');
      }
    }

    final contract = Contract.fromJson(data);

    // Try to notify the tenant if they are already registered
    if (inviteeEmail != null && inviteeEmail.trim().isNotEmpty) {
      try {
        final inviteeProfile = await _client
            .from('profiles')
            .select('id')
            .eq('email', inviteeEmail.trim().toLowerCase())
            .maybeSingle();
      
      if (inviteeProfile != null) {
        final property = await _client
            .from('properties')
            .select('name, address, title')
            .eq('id', propertyId)
            .maybeSingle();
            
        final propName = property?['name'] ?? property?['title'] ?? property?['address'] ?? 'bir mülk';

        await _createNotification(
          userId: inviteeProfile['id'] as String,
          title: 'Yeni Kira Sözleşmesi Daveti',
          body: '$propName için yeni bir kira sözleşmesi daveti aldınız.',
          type: 'contract',
          relatedId: token,
        );
      }
    } catch (e) {
      debugPrint('Silent notification failure: $e');
    }
    }

    return contract;
  }

  /// Direct offline activation for contract by agency (bypassing tenant digital accept)
  Future<bool> activateContractDirectly({
    required String contractId,
    required String propertyId,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    try {
      // 1. Try calling activate_contract_offline RPC (SECURITY DEFINER)
      try {
        final res = await _client.rpc('activate_contract_offline', params: {
          'p_contract_id': contractId,
          'p_property_id': propertyId,
        });
        if (res is Map && res['success'] == true) {
          return true;
        } else if (res is Map && res['message'] != null) {
          debugPrint('activate_contract_offline RPC message: ${res['message']}');
        }
      } catch (rpcErr) {
        debugPrint('activate_contract_offline RPC failed, trying direct update: $rpcErr');
      }

      // 2. Direct update fallback
      final contractData = await _client
          .from('contracts')
          .select('tenant_name')
          .eq('id', contractId)
          .maybeSingle();

      final tenantName = contractData?['tenant_name'] as String?;

      // Update contract to active
      await _client.from('contracts').update({
        'status': 'active',
        'updated_at': DateTime.now().toIso8601String(),
      }).eq('id', contractId);

      // Update property tenant_name if present
      if (tenantName != null && tenantName.trim().isNotEmpty) {
        try {
          await _client.from('properties').update({
            'tenant_name': tenantName.trim(),
          }).eq('id', propertyId);
        } catch (_) {}
      }

      // Generate rent payments immediately
      await generateRentPayments(propertyId);

      // Activity log
      try {
        await _logActivity(propertyId, 'contract_activated_offline', {
          'contract_id': contractId,
          'activated_by': user.id,
        });
      } catch (_) {}

      return true;
    } catch (e) {
      debugPrint('Error activating contract directly: $e');
      rethrow;
    }
  }

  Future<String> createInvitation({
    required String propertyId,
    required String inviteeEmail,
    String? inviterName,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    final token = DateTime.now().millisecondsSinceEpoch.toString();
    
    final profile = await _client.from('profiles').select('role').eq('id', user.id).maybeSingle();
    final userRole = profile?['role'] as String?;

    final Map<String, dynamic> insertPayload = {
      'property_id': propertyId,
      'inviter_id': user.id,
      'inviter_name': inviterName ?? (userRole == 'agency' ? 'Agency' : 'Landlord'),
      'invitee_email': inviteeEmail.trim().toLowerCase(),
      'token': token,
      'status': 'pending',
      'expires_at': DateTime.now().add(const Duration(days: 7)).toIso8601String(),
    };

    if (userRole == 'agency') {
      insertPayload['agency_id'] = user.id;
    }

    await _client.from('invitations').insert(insertPayload);

    // Notify tenant if registered user exists
    try {
      final inviteeProfile = await _client
          .from('profiles')
          .select('id')
          .eq('email', inviteeEmail.trim().toLowerCase())
          .maybeSingle();

      if (inviteeProfile != null) {
        final property = await _client
            .from('properties')
            .select('name, address, title')
            .eq('id', propertyId)
            .maybeSingle();

        final propName = property?['name'] ?? property?['title'] ?? property?['address'] ?? 'bir mülk';

        await _createNotification(
          userId: inviteeProfile['id'] as String,
          title: 'Yeni Davet',
          body: '$propName için yeni bir davet aldınız.',
          type: 'contract',
          relatedId: token,
        );
      }
    } catch (e) {
      debugPrint('Silent notification creation error: $e');
    }

    return token;
  }

  Future<Contract> getContractByToken(String token) async {
    final response = await _client
        .from('contracts')
        .select('*, properties(*)')
        .eq('token', token)
        .single();
    
    return Contract.fromJson(response);
  }

  Future<void> proposeRevision(String token, String feedback) async {
    final contractResponse = await _client.from('contracts').select().eq('token', token).single();
    final contract = Contract.fromJson(contractResponse);
    
    await _client.from('contracts').update({
      'status': 'negotiating',
      'tenant_feedback': feedback,
    }).eq('token', token);

    // Notify landlord
    await _createNotification(
      userId: contract.landlordId,
      title: 'Contract Revision',
      body: 'The tenant has requested a revision to the contract terms.',
      type: 'contract',
      relatedId: contract.propertyId,
    );
  }

  Future<void> updateContractTerms(String contractId, {
    double? monthlyRent,
    double? depositAmount,
    String? depositCurrency,
    int? dueDay,
    DateTime? startDate,
    DateTime? endDate,
    TaxType? taxType,
    List<ExpenseItem>? expensesConfig,
    String? contractUrl,
  }) async {
    final updateData = <String, dynamic>{
      'status': 'pending', // Re-send as pending
      'tenant_feedback': null, // Clear feedback
    };
    
    if (monthlyRent != null) updateData['monthly_rent'] = monthlyRent;
    if (depositAmount != null) updateData['deposit_amount'] = depositAmount;
    if (depositCurrency != null) updateData['deposit_currency'] = depositCurrency;
    if (dueDay != null) updateData['due_day'] = dueDay;
    if (startDate != null) updateData['start_date'] = startDate.toIso8601String();
    if (endDate != null) updateData['end_date'] = endDate.toIso8601String();
    if (taxType != null) updateData['tax_type'] = taxType.name;
    if (expensesConfig != null) updateData['expenses_config'] = expensesConfig.map((e) => e.toJson()).toList();
    if (contractUrl != null) updateData['contract_url'] = contractUrl;

    await _client.from('contracts').update(updateData).eq('id', contractId);

    // Notify tenant/invitee
    final contractData = await _client.from('contracts').select().eq('id', contractId).single();
    final targetUserId = await _getCounterpartyId(contractData);
    
    if (targetUserId != null) {
      await _createNotification(
        userId: targetUserId,
        title: 'New Contract Terms',
        body: 'The landlord has sent updated terms for your invitation. Tap to review.',
        type: 'contract',
        relatedId: contractData['property_id'],
      );
    }
  }

  Future<void> updateContractTenantDetails(String contractId, {
    String? tenantName,
    String? inviteeEmail,
    String? tenantIdNumber,
    String? tenantPhone,
    String? tenantNotes,
    String? tenantIdDocumentUrl,
    List<TenantSecondaryContact>? tenantSecondaryContacts,
  }) async {
    final payload = <String, dynamic>{
      if (tenantName != null) 'tenant_name': tenantName,
      if (inviteeEmail != null) 'invitee_email': inviteeEmail.trim().toLowerCase(),
      'tenant_id_number': tenantIdNumber,
      'tenant_phone': tenantPhone,
      'tenant_notes': tenantNotes,
      'tenant_id_document_url': tenantIdDocumentUrl,
      if (tenantSecondaryContacts != null)
        'tenant_secondary_contacts': tenantSecondaryContacts.map((c) => c.toJson()).toList(),
      'updated_at': DateTime.now().toUtc().toIso8601String(),
    };
    await _client.from('contracts').update(payload).eq('id', contractId);
  }

  /// Updates or assigns an invitee email to an existing contract and generates a token if empty
  Future<String> updateContractTenantEmail({
    required String contractId,
    required String inviteeEmail,
    String? propertyId,
  }) async {
    final cleanEmail = inviteeEmail.trim().toLowerCase();

    // Verify or ensure token exists
    final contractData = await _client
        .from('contracts')
        .select('token')
        .eq('id', contractId)
        .maybeSingle();

    String token = (contractData?['token'] as String?) ?? '';
    if (token.isEmpty) {
      token = DateTime.now().millisecondsSinceEpoch.toString();
    }

    await _client.from('contracts').update({
      'invitee_email': cleanEmail,
      'token': token,
      'updated_at': DateTime.now().toUtc().toIso8601String(),
    }).eq('id', contractId);

    return token;
  }

  Future<void> acceptContract(String? token) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    try {
      Map<String, dynamic>? contractData;
      if (token != null && token.isNotEmpty) {
        contractData = await _client
            .from('contracts')
            .select('id, property_id, status, tenant_id')
            .eq('token', token)
            .maybeSingle();
      }

      // If user is already the assigned tenant and status is active, treat as idempotent success
      if (contractData != null && contractData['tenant_id'] == user.id && contractData['status'] == 'active') {
        return;
      }

      bool rpcSucceeded = false;
      try {
        await _client.rpc('accept_contract', params: {
          'contract_token': token, // null ise RPC email fallback'e geçer
        });
        rpcSucceeded = true;
      } catch (rpcErr) {
        debugPrint('DEBUG [acceptContract]: RPC accept_contract error: $rpcErr');
        // Fallback: Check if contract is already active or unassigned so we can claim directly
        Map<String, dynamic>? recheck;
        if (token != null && token.isNotEmpty) {
          recheck = await _client
              .from('contracts')
              .select('id, property_id, tenant_id, status')
              .eq('token', token)
              .maybeSingle();
        } else if (user.email != null) {
          recheck = await _client
              .from('contracts')
              .select('id, property_id, tenant_id, status')
              .ilike('invitee_email', user.email!.trim().toLowerCase())
              .order('created_at', ascending: false)
              .limit(1)
              .maybeSingle();
        }

        if (recheck != null && (recheck['tenant_id'] == user.id || recheck['tenant_id'] == null)) {
          await _client.from('contracts').update({
            'status': 'active',
            'tenant_id': user.id,
            'updated_at': DateTime.now().toUtc().toIso8601String(),
          }).eq('id', recheck['id']);

          await _client.from('properties').update({
            'tenant_id': user.id,
          }).eq('id', recheck['property_id']);

          contractData = recheck;
          rpcSucceeded = true;
        } else {
          rethrow;
        }
      }

      if (contractData == null && user.email != null) {
        contractData = await _client
            .from('contracts')
            .select('id, property_id')
            .ilike('invitee_email', user.email!.trim().toLowerCase())
            .order('created_at', ascending: false)
            .limit(1)
            .maybeSingle();
      }

      if (contractData != null && rpcSucceeded) {
        final propertyId = contractData['property_id'] as String;
        final contractId = contractData['id'] as String;

        await _notifyPropertyManagers(
          propertyId: propertyId,
          title: 'Kira Sözleşmesi İmzalandı',
          body: 'Kiracı sözleşme şartlarını kabul etti ve sözleşmeyi onayladı.',
          type: 'contract',
          relatedId: propertyId,
        );

        try {
          await _logActivity(propertyId, 'contract_accepted', {
            'contract_id': contractId,
          });
        } catch (_) {}
      }
    } catch (e) {
      print('DEBUG ERROR [acceptContract]: $e');
      rethrow;
    }
  }

  Future<Contract> renewContract({
    required Contract currentContract,
    required DateTime newStartDate,
    required DateTime newEndDate,
    required double newMonthlyRent,
    double? newDepositAmount,
    required bool isAgency,
    List<ExpenseItem>? expensesConfig,
  }) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    final token = DateTime.now().millisecondsSinceEpoch.toString();
    final initialStatus = isAgency ? 'active' : 'pending';

    final Map<String, dynamic> insertPayload = {
      'property_id': currentContract.propertyId,
      'landlord_id': currentContract.landlordId,
      'tenant_id': currentContract.tenantId,
      'agency_id': currentContract.agencyId ?? (isAgency ? user.id : null),
      'inviter_name': currentContract.inviterName,
      'invitee_email': currentContract.inviteeEmail,
      'monthly_rent': newMonthlyRent,
      'deposit_amount': newDepositAmount ?? currentContract.depositAmount,
      'currency': currentContract.currency,
      'deposit_currency': currentContract.depositCurrency,
      'due_day': currentContract.dueDay,
      'start_date': newStartDate.toIso8601String(),
      'end_date': newEndDate.toIso8601String(),
      'tax_type': currentContract.taxType.name,
      'expenses_config': (expensesConfig ?? currentContract.expensesConfig).map((e) => e.toJson()).toList(),
      'contract_url': currentContract.contractUrl,
      'token': token,
      'status': initialStatus,
      'tenant_name': currentContract.tenantName,
      'tenant_id_number': currentContract.tenantIdNumber,
      'tenant_phone': currentContract.tenantPhone,
      'tenant_notes': currentContract.tenantNotes,
      'tenant_id_document_url': currentContract.tenantIdDocumentUrl,
      'tenant_secondary_contacts': currentContract.tenantSecondaryContacts.map((c) => c.toJson()).toList(),
    };

    final data = await _client.from('contracts').insert(insertPayload).select().single();
    final renewedContract = Contract.fromJson(data);

    // Activity log
    final logType = isAgency ? 'contract_renewed_by_agency' : 'contract_renewal_proposed_by_landlord';
    try {
      await _logActivity(currentContract.propertyId, logType, {
        'contract_id': renewedContract.id,
        'previous_contract_id': currentContract.id,
        'new_start_date': newStartDate.toIso8601String(),
        'new_end_date': newEndDate.toIso8601String(),
        'new_monthly_rent': newMonthlyRent,
        'is_agency': isAgency,
      });
    } catch (e) {
      debugPrint('Silent log activity failure: $e');
    }

    // Notification to tenant
    try {
      final property = await _client
          .from('properties')
          .select('name, address, title')
          .eq('id', currentContract.propertyId)
          .maybeSingle();
      final propName = property?['name'] ?? property?['title'] ?? property?['address'] ?? 'Mülk';

      if (currentContract.tenantId != null) {
        if (isAgency) {
          await _createNotification(
            userId: currentContract.tenantId!,
            title: 'Kira Sözleşmeniz Yenilendi',
            body: '$propName için yeni dönem sözleşmeniz acente tarafından oluşturuldu.',
            type: 'contract',
            relatedId: currentContract.propertyId,
          );
        } else {
          await _createNotification(
            userId: currentContract.tenantId!,
            title: 'Yeni Dönem Sözleşme Teklifi',
            body: '$propName için ev sahibiniz yeni dönem sözleşmesi teklif etti. Lütfen onaylayın.',
            type: 'contract',
            relatedId: currentContract.propertyId,
          );
        }
      }
    } catch (e) {
      debugPrint('Silent notification failure: $e');
    }

    return renewedContract;
  }

  Future<void> acceptRenewedContract(String contractId, String propertyId) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    await _client.from('contracts').update({
      'status': 'active',
      'tenant_id': user.id,
      'updated_at': DateTime.now().toUtc().toIso8601String(),
    }).eq('id', contractId);

    try {
      await _logActivity(propertyId, 'contract_renewal_accepted', {
        'contract_id': contractId,
        'accepted_by': user.id,
      });
    } catch (_) {}

    try {
      await _notifyPropertyManagers(
        propertyId: propertyId,
        title: 'Yeni Dönem Sözleşmesi Onaylandı',
        body: 'Kiracı yeni dönem kira sözleşmesini onayladı.',
        type: 'contract',
        relatedId: propertyId,
      );
    } catch (_) {}
  }

  Future<void> declineRenewedContract(String contractId, String propertyId) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('User not logged in');

    await _client.from('contracts').update({
      'status': 'declined',
      'updated_at': DateTime.now().toUtc().toIso8601String(),
    }).eq('id', contractId);

    try {
      await _logActivity(propertyId, 'contract_renewal_declined', {
        'contract_id': contractId,
        'declined_by': user.id,
      });
    } catch (_) {}

    try {
      await _notifyPropertyManagers(
        propertyId: propertyId,
        title: 'Yeni Dönem Sözleşme Teklifi Reddedildi',
        body: 'Kiracı yeni dönem kira teklifini reddetti.',
        type: 'contract',
        relatedId: propertyId,
      );
    } catch (_) {}
  }

  Future<List<Contract>> getContractsForProperty(String propertyId) async {
    final response = await _client
        .from('contracts')
        .select()
        .eq('property_id', propertyId)
        .order('created_at');
    
    return (response as List).map((json) => Contract.fromJson(json as Map<String, dynamic>)).toList();
  }

  /// Real-time stream of the currently effective contract for a property.
  /// If multiple contracts exist (e.g. current + renewed future contract),
  /// this resolves to the contract whose date covers today.
  Stream<Contract?> getActiveContractStream(String propertyId) {
    return resilientStream(
      () => _client
          .from('contracts')
          .stream(primaryKey: ['id'])
          .eq('property_id', propertyId)
          .cast<dynamic>()
          .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
          .map((rows) {
            final contracts = rows
                .map((json) => Contract.fromJson(json))
                .where((c) => c.status != ContractStatus.declined)
                .toList();
            if (contracts.isEmpty) return null;

            final now = DateTime.now();
            final today = DateTime(now.year, now.month, now.day);

            // 1. Check contracts that cover today (startDate <= today && (endDate == null || endDate >= today))
            final currentCoverage = contracts.where((c) {
              final startsInPastOrToday = c.startDate == null || 
                  !DateTime(c.startDate!.year, c.startDate!.month, c.startDate!.day).isAfter(today);
              final endsInFutureOrToday = c.endDate == null || 
                  !DateTime(c.endDate!.year, c.endDate!.month, c.endDate!.day).isBefore(today);
              return startsInPastOrToday && endsInFutureOrToday &&
                  (c.status == ContractStatus.active || 
                   c.status == ContractStatus.revisionRequested || 
                   c.status == ContractStatus.terminationRequested ||
                   c.status == ContractStatus.inactive);
            }).toList();

            if (currentCoverage.isNotEmpty) {
              currentCoverage.sort((a, b) {
                if (a.startDate != null && b.startDate != null) {
                  final cmp = b.startDate!.compareTo(a.startDate!);
                  if (cmp != 0) return cmp;
                }
                final aTime = a.updatedAt ?? a.createdAt ?? DateTime(2000);
                final bTime = b.updatedAt ?? b.createdAt ?? DateTime(2000);
                return bTime.compareTo(aTime);
              });
              return currentCoverage.first;
            }

            // 2. If no contract covers today, prefer contracts that started in the past or today
            final pastOrCurrent = contracts.where((c) {
              return c.startDate == null || 
                  !DateTime(c.startDate!.year, c.startDate!.month, c.startDate!.day).isAfter(today);
            }).toList();

            if (pastOrCurrent.isNotEmpty) {
              pastOrCurrent.sort((a, b) {
                final aTime = a.updatedAt ?? a.createdAt ?? DateTime(2000);
                final bTime = b.updatedAt ?? b.createdAt ?? DateTime(2000);
                return bTime.compareTo(aTime);
              });
              return pastOrCurrent.first;
            }

            // 3. Fallback: only future contracts exist
            contracts.sort((a, b) {
              final aTime = a.updatedAt ?? a.createdAt ?? DateTime(2000);
              final bTime = b.updatedAt ?? b.createdAt ?? DateTime(2000);
              return bTime.compareTo(aTime);
            });
            return contracts.first;
          }),
      debugName: 'getActiveContractStream($propertyId)',
    );
  }

  /// Real-time stream of upcoming/renewed contracts starting in the future.
  Stream<Contract?> getUpcomingContractStream(String propertyId) {
    return resilientStream(
      () => _client
          .from('contracts')
          .stream(primaryKey: ['id'])
          .eq('property_id', propertyId)
          .cast<dynamic>()
          .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
          .map((rows) {
            final now = DateTime.now();
            final today = DateTime(now.year, now.month, now.day);
            final upcoming = rows
                .map((json) => Contract.fromJson(json))
                .where((c) {
                  if (c.status == ContractStatus.declined || c.status == ContractStatus.expired) {
                    return false;
                  }
                  if (c.startDate == null) return false;
                  final start = DateTime(c.startDate!.year, c.startDate!.month, c.startDate!.day);
                  return start.isAfter(today);
                })
                .toList();

            if (upcoming.isEmpty) return null;
            // Sort by earliest upcoming start date
            upcoming.sort((a, b) => a.startDate!.compareTo(b.startDate!));
            return upcoming.first;
          }),
      debugName: 'getUpcomingContractStream($propertyId)',
    );
  }

  /// Internal one-shot fetch (kept for use inside repository methods).
  Future<Contract?> getActiveContract(String propertyId) async {
    final response = await _client
        .from('contracts')
        .select()
        .eq('property_id', propertyId)
        .filter('status', 'in', '(active,revision_requested,termination_requested,inactive,pending,negotiating)')
        .order('updated_at', ascending: false);
    final list = (response as List).map((json) => Contract.fromJson(json as Map<String, dynamic>)).toList();
    if (list.isEmpty) return null;

    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final currentCoverage = list.where((c) {
      final startsInPastOrToday = c.startDate == null || 
          !DateTime(c.startDate!.year, c.startDate!.month, c.startDate!.day).isAfter(today);
      final endsInFutureOrToday = c.endDate == null || 
          !DateTime(c.endDate!.year, c.endDate!.month, c.endDate!.day).isBefore(today);
      return startsInPastOrToday && endsInFutureOrToday &&
          (c.status == ContractStatus.active || 
           c.status == ContractStatus.revisionRequested || 
           c.status == ContractStatus.terminationRequested ||
           c.status == ContractStatus.inactive);
    }).toList();

    if (currentCoverage.isNotEmpty) return currentCoverage.first;
    return list.first;
  }

  /// Real-time stream of proposed_changes for a specific contract.
  Stream<Map<String, dynamic>?> getContractProposalStream(String contractId) {
    return resilientStream(
      () => _client
          .from('contracts')
          .stream(primaryKey: ['id'])
          .eq('id', contractId)
          .cast<dynamic>()
          .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
          .map((rows) {
            if (rows.isEmpty) return null;
            final changes = rows.first['proposed_changes'] as Map<String, dynamic>?;
            if (changes == null) return null;
            return {
              'changes': changes,
              'proposed_by': rows.first['proposed_by'],
            };
          }),
      debugName: 'getContractProposalStream($contractId)',
    );
  }

  /// Landlord proposes a contract change. Stores in proposed_changes; sets status revision_requested.
  Future<void> proposeContractChanges(String contractId, Map<String, dynamic> changes) async {
    await _client.rpc('propose_contract_changes', params: {
      'p_contract_id': contractId,
      'p_changes': changes,
    });

    // Notify other party
    final contractData = await _client.from('contracts').select().eq('id', contractId).single();
    final user = _client.auth.currentUser;
    if (user != null) {
      final targetUserId = await _getCounterpartyId(contractData);
      final isLandlord = user.id == contractData['landlord_id'];
      final roleName = isLandlord ? 'Landlord' : 'Tenant';

      if (targetUserId != null) {
        final isInvitationUpdate = contractData['status'] == 'pending';
        // Use token as relatedId for tenants to ensure they can open the invitation screen
        final relatedId = (targetUserId == contractData['tenant_id']) 
            ? contractData['token'] 
            : contractData['property_id'];

        await _createNotification(
          userId: targetUserId,
          title: isInvitationUpdate ? 'New Contract Terms' : 'Contract Revision',
          body: isInvitationUpdate 
            ? 'The $roleName has sent updated terms for your invitation. Tap to review.'
            : '$roleName has proposed new changes to the contract terms.',
          type: 'contract',
          relatedId: contractData['property_id'],
        );
      }
    }
  }

  /// Directly updates contract terms without requiring a proposal workflow (used by agency).
  Future<void> directUpdateContract(
    String contractId,
    Map<String, dynamic> changes, {
    required String propertyId,
  }) async {
    final updateData = <String, dynamic>{
      'proposed_changes': null,
      'proposed_by': null,
      'status': 'active',
      'updated_at': DateTime.now().toUtc().toIso8601String(),
    };

    if (changes.containsKey('monthly_rent')) updateData['monthly_rent'] = changes['monthly_rent'];
    if (changes.containsKey('currency')) updateData['currency'] = changes['currency'];
    if (changes.containsKey('deposit_amount')) updateData['deposit_amount'] = changes['deposit_amount'];
    if (changes.containsKey('deposit_currency')) updateData['deposit_currency'] = changes['deposit_currency'];
    if (changes.containsKey('due_day')) updateData['due_day'] = changes['due_day'];
    if (changes.containsKey('start_date')) updateData['start_date'] = changes['start_date'];
    if (changes.containsKey('end_date')) updateData['end_date'] = changes['end_date'];
    if (changes.containsKey('tax_type')) updateData['tax_type'] = changes['tax_type'];
    if (changes.containsKey('expenses_config')) updateData['expenses_config'] = changes['expenses_config'];

    await _client.from('contracts').update(updateData).eq('id', contractId);

    // Regenerate rent payments with updated contract terms
    await generateRentPayments(propertyId);

    // Notify participants
    try {
      final contractData = await _client.from('contracts').select().eq('id', contractId).single();
      final user = _client.auth.currentUser;
      final tenantId = contractData['tenant_id'] as String?;
      final landlordId = contractData['landlord_id'] as String?;

      if (tenantId != null && tenantId != user?.id) {
        await _createNotification(
          userId: tenantId,
          title: 'Contract Updated',
          body: 'Agency has updated the contract terms.',
          type: 'contract',
          relatedId: propertyId,
        );
      }
      if (landlordId != null && landlordId != user?.id) {
        await _createNotification(
          userId: landlordId,
          title: 'Contract Updated',
          body: 'Agency has updated the contract terms for your property.',
          type: 'contract',
          relatedId: propertyId,
        );
      }
    } catch (_) {}
  }

  /// Propose early contract termination. Stores in proposed_changes; sets status termination_requested.
  Future<void> requestContractTermination(String contractId, DateTime terminationDate) async {
    await _client.rpc('propose_contract_termination', params: {
      'p_contract_id': contractId,
      'p_termination_date': terminationDate.toIso8601String(),
    });

    final contractData = await _client.from('contracts').select().eq('id', contractId).single();
    final propertyId = contractData['property_id'] as String;
    final user = _client.auth.currentUser;

    try {
      await _logActivity(propertyId, 'contract_termination_requested', {
        'contract_id': contractId,
        'termination_date': terminationDate.toIso8601String(),
      });
    } catch (_) {}

    // Notify other party and managing agency
    if (user != null) {
      final targetUserId = user.id == contractData['landlord_id'] ? contractData['tenant_id'] : contractData['landlord_id'];
      if (targetUserId != null) {
        await _createNotification(
          userId: targetUserId,
          title: 'Contract Termination Requested',
          body: 'A request has been made to end the contract early.',
          type: 'contract',
          relatedId: propertyId,
        );
      }

      final agencyId = await _getAgencyId(propertyId);
      if (agencyId != null && agencyId.isNotEmpty && agencyId != user.id && agencyId != targetUserId) {
        await _createNotification(
          userId: agencyId,
          title: 'Contract Termination Requested',
          body: 'A request has been made to end the contract early.',
          type: 'contract',
          relatedId: propertyId,
        );
      }
    }
  }

  /// Tenant accepts proposed changes. Applies them to contract fields; clears proposal; sets active.
  Future<void> acceptProposedChanges(String contractId) async {
    await _client.rpc('accept_proposed_changes', params: {
      'p_contract_id': contractId,
    });

    final contractData = await _client.from('contracts').select().eq('id', contractId).single();
    final propertyId = contractData['property_id'] as String;
    final user = _client.auth.currentUser;

    try {
      await _logActivity(propertyId, 'contract_changes_accepted', {
        'contract_id': contractId,
      });
    } catch (_) {}

    // Notify other party and managing agency
    if (user != null) {
      final targetUserId = user.id == contractData['landlord_id'] ? contractData['tenant_id'] : contractData['landlord_id'];
      if (targetUserId != null) {
        await _createNotification(
          userId: targetUserId,
          title: 'Contract Changes Accepted',
          body: 'The proposed contract changes have been accepted.',
          type: 'contract',
          relatedId: propertyId,
        );
      }

      final agencyId = await _getAgencyId(propertyId);
      if (agencyId != null && agencyId.isNotEmpty && agencyId != user.id && agencyId != targetUserId) {
        await _createNotification(
          userId: agencyId,
          title: 'Contract Changes Accepted',
          body: 'The proposed contract changes have been accepted.',
          type: 'contract',
          relatedId: propertyId,
        );
      }
    }
  }

  /// Tenant declines proposed changes. Clears proposal; reverts status to active (terms unchanged).
  Future<void> declineProposedChanges(String contractId) async {
    final user = _client.auth.currentUser;
    if (user == null) return;

    // Fetch before RPC to know who proposed
    final contractBefore = await _client.from('contracts').select().eq('id', contractId).single();
    final propertyId = contractBefore['property_id'] as String;
    final wasProposedByMe = contractBefore['proposed_by'] == user.id;

    await _client.rpc('decline_proposed_changes', params: {
      'p_contract_id': contractId,
    });

    try {
      await _logActivity(propertyId, 'contract_changes_declined', {
        'contract_id': contractId,
        'was_cancelled': wasProposedByMe,
      });
    } catch (_) {}

    // Notify other party and managing agency
    final targetUserId = await _getCounterpartyId(contractBefore);

    if (targetUserId != null) {
      final isLandlord = user.id == contractBefore['landlord_id'];
      final roleName = isLandlord ? 'Landlord' : 'Tenant';

      await _createNotification(
        userId: targetUserId,
        title: wasProposedByMe ? 'Revision Cancelled' : 'Revision Declined',
        body: wasProposedByMe
          ? '$roleName has withdrawn their proposed contract changes.'
          : '$roleName has declined the proposed contract changes.',
        type: 'contract',
        relatedId: propertyId,
      );
    }

    final agencyId = await _getAgencyId(propertyId);
    if (agencyId != null && agencyId.isNotEmpty && agencyId != user.id && agencyId != targetUserId) {
      await _createNotification(
        userId: agencyId,
        title: wasProposedByMe ? 'Revision Cancelled' : 'Revision Declined',
        body: wasProposedByMe
          ? 'Proposed contract changes were withdrawn.'
          : 'Proposed contract changes were declined.',
        type: 'contract',
        relatedId: propertyId,
      );
    }
  }

  Stream<List<Map<String, dynamic>>> getPendingContractsStreamForEmail(String email) {
    final cleanEmail = email.trim().toLowerCase();
    return resilientStream(
      () {
        // Initial direct query to immediately fetch contracts without waiting for websocket
        final directStream = Stream.fromFuture(
          _client
              .from('contracts')
              .select()
              .ilike('invitee_email', cleanEmail)
              .then((rows) => _filterAndEnrichContracts(rows))
              .catchError((e) {
                debugPrint('DEBUG [PendingContracts direct]: $e');
                return <Map<String, dynamic>>[];
              }),
        );

        final realtimeStream = _client
            .from('contracts')
            .stream(primaryKey: ['id'])
            .eq('invitee_email', cleanEmail)
            .cast<dynamic>()
            .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
            .asyncMap((rows) => _filterAndEnrichContracts(rows));

        return Rx.merge([directStream, realtimeStream]);
      },
      debugName: 'getPendingContractsStreamForEmail($cleanEmail)',
    );
  }

  /// Apple "Hide My Email" için: invitee_email yerine tenant_id ile pending kontratları getir.
  /// Kiracı daveti kabul etmeden önce tenant_id boş olduğundan bu stream başlangıçta boş döner;
  /// Supabase RPC email doğrulamasını bypass edince tenant_id set edilir ve bu stream devreye girer.
  Stream<List<Map<String, dynamic>>> getPendingContractsStreamForUserId(String userId) {
    return resilientStream(
      () => _client
          .from('contracts')
          .stream(primaryKey: ['id'])
          .eq('tenant_id', userId)
          .cast<dynamic>()
          .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
          .asyncMap((rows) => _filterAndEnrichContracts(rows)),
      debugName: 'getPendingContractsStreamForUserId($userId)',
    );
  }

  Future<List<Map<String, dynamic>>> _filterAndEnrichContracts(List<Map<String, dynamic>> rows) async {
    final pendingRows = rows
        .where((r) {
          final status = r['status'] as String?;
          // 'revision_requested' with a tenant_id means the landlord proposed changes
          // on an ACTIVE contract. The tenant sees this via Property Detail screen,
          // NOT as a new invitation card on the dashboard.
          if (status == 'revision_requested' && r['tenant_id'] != null) {
            return false;
          }
          final isUnclaimedActive = status == 'active' && r['tenant_id'] == null;
          return status == 'pending' || status == 'negotiating' || status == 'revision_requested' || isUnclaimedActive;
        })
        .toList();

    if (pendingRows.isEmpty) return [];

    final propertyIds = pendingRows.map((r) => r['property_id'] as String).toSet().toList();
    Map<String, dynamic> propsMap = {};
    try {
      final propsResponse = await _client.from('properties').select().inFilter('id', propertyIds);
      propsMap = {for (var p in propsResponse) p['id'] as String: p};
    } catch (e) {
      debugPrint('DEBUG: Error enriching properties for contracts: $e');
    }

    return pendingRows.map((item) {
      final propData = propsMap[item['property_id']] ?? {
        'id': item['property_id'],
        'name': item['inviter_name'] ?? 'Mülk',
        'address': '',
        'currency': item['currency'] ?? 'EUR',
        'default_monthly_rent': item['monthly_rent'],
      };
      return {
        ...item,
        'type': 'contract',
        'target_role': 'tenant',
        'properties': propData,
      };
    }).toList();
  }

  Stream<List<Map<String, dynamic>>> getPendingInvitationsStreamForEmail(String email) {
    final cleanEmail = email.trim().toLowerCase();
    return resilientStream(
      () {
        // Initial direct REST query (case-insensitive) so landlord invites appear immediately
        // without depending solely on Realtime websocket delivery.
        final directStream = Stream.fromFuture(
          _client
              .from('invitations')
              .select()
              .ilike('invitee_email', cleanEmail)
              .then((rows) => _filterAndEnrichInvitations(rows))
              .catchError((e) {
                debugPrint('DEBUG [PendingInvitations direct]: $e');
                return <Map<String, dynamic>>[];
              }),
        );

        final realtimeStream = _client
            .from('invitations')
            .stream(primaryKey: ['id'])
            .eq('invitee_email', cleanEmail)
            .cast<dynamic>()
            .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
            .asyncMap((rows) => _filterAndEnrichInvitations(rows));

        return Rx.merge([directStream, realtimeStream]);
      },
      debugName: 'getPendingInvitationsStreamForEmail($cleanEmail)',
    );
  }

  /// invitations tablosu bu projede kullanılmıyor; her şey contracts tablosunda yürüyor.
  /// uid-bazlı sorgulama contracts için getPendingContractsStreamForUserId ile yapılıyor.
  Stream<List<Map<String, dynamic>>> getPendingInvitationsStreamForUserId(String userId) {
    return Stream.value([]);
  }

  Future<List<Map<String, dynamic>>> _filterAndEnrichInvitations(List<Map<String, dynamic>> rows) async {
    final pendingRows = rows
        .where((r) => r['status'] == 'pending')
        .toList();

    if (pendingRows.isEmpty) return [];

    final propertyIds = pendingRows.map((r) => r['property_id'] as String).toSet().toList();
    Map<String, dynamic> propsMap = {};
    try {
      final propsResponse = await _client.from('properties').select().inFilter('id', propertyIds);
      propsMap = {for (var p in propsResponse) p['id'] as String: p};
    } catch (e) {
      debugPrint('DEBUG: Error enriching properties for invitations: $e');
    }

    return pendingRows.map((item) {
      final token = item['token'] as String? ?? '';
      final dbRole = item['target_role'] as String?;
      final targetRole = dbRole ?? (token.startsWith('landlord_') ? 'landlord' : 'tenant');
      final propData = propsMap[item['property_id']] ?? {
        'id': item['property_id'],
        'name': item['inviter_name'] ?? 'Mülk',
        'address': '',
      };
      return {
        ...item,
        'type': 'invitation',
        'target_role': targetRole,
        'properties': propData,
      };
    }).toList();
  }

  Future<void> removeTenant(String propertyId, String inviteId) async {
    // We use a secure RPC to handle this atomically and bypass client-side RLS for deletions
    await _client.rpc('leave_property', params: {
      'p_property_id': propertyId,
      'p_invite_id': inviteId,
    });

    try {
      await _logActivity(propertyId, 'tenant_removed', {
        'invite_id': inviteId,
      });
    } catch (_) {}
  }

  Future<void> generateRentPayments(String propertyId) async {
    try {
      await _client.rpc('generate_missing_rent_payments', params: {
        'p_property_id': propertyId,
      });
    } catch (e) {
      print('DEBUG ERROR [generateRentPayments]: $e');
    }
  }

  Stream<List<RentPayment>> getRentPaymentsStream(String propertyId) {
    return resilientStream(
      () => _client
          .from('rent_payments')
          .stream(primaryKey: ['id'])
          .eq('property_id', propertyId)
          .order('due_date', ascending: false)
          .map((data) {
        // Map to domain objects
        final rawList = (data as List).map((json) => RentPayment.fromJson(json as Map<String, dynamic>)).toList();
        
        // ── Group and deduplicate payments by month & title ──
        final Map<String, List<RentPayment>> groupedByMonth = {};
        for (final p in rawList) {
          final key = '${p.dueDate.year}-${p.dueDate.month}';
          groupedByMonth.putIfAbsent(key, () => []).add(p);
        }

        final List<RentPayment> list = [];
        for (final monthList in groupedByMonth.values) {
          final Map<String, RentPayment> bestByTitle = {};
          for (final p in monthList) {
            final titleKey = p.title.trim().toLowerCase();
            final existing = bestByTitle[titleKey];
            if (existing == null) {
              bestByTitle[titleKey] = p;
            } else {
              // Directly pick active bill with amount > 0 or receipt declared
              if (p.amount > 0 && existing.amount == 0) {
                bestByTitle[titleKey] = p;
              } else if (p.status == 'declared' && existing.status != 'declared') {
                bestByTitle[titleKey] = p;
              } else if (p.receiptUrl != null && existing.receiptUrl == null) {
                bestByTitle[titleKey] = p;
              }
            }
          }
          list.addAll(bestByTitle.values);
        }

        // Perform STABLE sort in Dart: due_date desc, created_at asc, id asc
        list.sort((a, b) {
          // Primary: due_date desc
          int cmp = b.dueDate.compareTo(a.dueDate);
          if (cmp != 0) return cmp;
          
          // Secondary: created_at asc
          if (a.createdAt != null && b.createdAt != null) {
            cmp = a.createdAt!.compareTo(b.createdAt!);
            if (cmp != 0) return cmp;
          }
          
          // Tertiary: id asc (for absolute stability)
          return a.id.compareTo(b.id);
        });
        
        return list;
      }),
      debugName: 'getRentPaymentsStream($propertyId)',
    );
  }

  Future<void> declareRentAsPaid(String paymentId, String propertyId, String monthName, DateTime dueDate, {String? receiptUrl, String? note}) async {
    await _client.from('rent_payments').update({
      'status': 'declared',
      'declared_at': DateTime.now().toIso8601String(),
      'receipt_url': receiptUrl,
      'owner_note': note,
    }).eq('id', paymentId);

    await _logActivity(propertyId, 'rent_declared', {
      'payment_id': paymentId,
      'month': monthName,
      'due_date': dueDate.toIso8601String(),
      'has_receipt': receiptUrl != null,
      'is_cash': receiptUrl == 'CASH',
    });

    await _notifyPropertyManagers(
      propertyId: propertyId,
      title: 'Rent Declared',
      body: 'Tenant has declared rent as paid for $monthName${receiptUrl == 'CASH' ? ' (Cash)' : ''}',
      type: 'rent',
      relatedId: propertyId,
    );
  }

  Future<void> approveRentPayment(
    String paymentId,
    String propertyId,
    String monthName,
    DateTime dueDate, {
    String? receiptUrl,
    String? note,
    String? paymentMethod,
  }) async {
    final Map<String, dynamic> updateData = {
      'status': 'paid',
      'paid_at': DateTime.now().toIso8601String(),
      'dispute_reason': null,
    };
    if (receiptUrl != null) {
      updateData['receipt_url'] = receiptUrl;
    }
    if (note != null && note.trim().isNotEmpty) {
      updateData['owner_note'] = note.trim();
    }
    if (paymentMethod != null && paymentMethod.isNotEmpty) {
      updateData['payment_method'] = paymentMethod;
    }

    await _client.from('rent_payments').update(updateData).eq('id', paymentId);

    if (propertyId.isNotEmpty) {
      try {
        await _logActivity(propertyId, 'rent_approved', {
          'payment_id': paymentId,
          'month': monthName,
          'due_date': dueDate.toIso8601String(),
        });
      } catch (e) {
        print('Error logging activity for rent approval: $e');
      }

      try {
        final tenantId = await _getTenantId(propertyId);
        if (tenantId != null && tenantId.isNotEmpty) {
          await _createNotification(
            userId: tenantId,
            title: 'Rent Approved',
            body: 'Rent payment for $monthName has been approved.',
            type: 'rent',
            relatedId: propertyId,
          );
        }
      } catch (e) {
        print('Error creating notification for rent approval: $e');
      }
    }
  }

  Future<void> declareRentPaymentsBatch({
    required List<String> paymentIds,
    required String propertyId,
    required String summaryTitle,
    String? receiptUrl,
    String? note,
  }) async {
    if (paymentIds.isEmpty) return;

    final Map<String, dynamic> updateData = {
      'status': 'declared',
      'declared_at': DateTime.now().toIso8601String(),
    };
    if (receiptUrl != null) {
      updateData['receipt_url'] = receiptUrl;
    }
    if (note != null && note.trim().isNotEmpty) {
      updateData['owner_note'] = note.trim();
    }

    await _client.from('rent_payments').update(updateData).inFilter('id', paymentIds);

    if (propertyId.isNotEmpty) {
      try {
        await _logActivity(propertyId, 'rent_declared', {
          'payment_ids': paymentIds,
          'count': paymentIds.length,
          'summary': summaryTitle,
          'has_receipt': receiptUrl != null,
          'is_cash': receiptUrl == 'CASH',
        });
      } catch (e) {
        print('Error logging activity for bulk rent declaration: $e');
      }

      try {
        await _notifyPropertyManagers(
          propertyId: propertyId,
          title: 'Payments Declared',
          body: 'Tenant has declared ${paymentIds.length} payments as paid: $summaryTitle',
          type: 'rent',
          relatedId: propertyId,
        );
      } catch (e) {
        print('Error notifying property managers for bulk rent declaration: $e');
      }
    }
  }

  Future<void> approveRentPaymentsBatch({
    required List<String> paymentIds,
    required String propertyId,
    required String summaryTitle,
    String? receiptUrl,
    String? note,
    String? paymentMethod,
  }) async {
    if (paymentIds.isEmpty) return;

    final Map<String, dynamic> updateData = {
      'status': 'paid',
      'paid_at': DateTime.now().toIso8601String(),
      'dispute_reason': null,
    };
    if (receiptUrl != null) {
      updateData['receipt_url'] = receiptUrl;
    }
    if (note != null && note.trim().isNotEmpty) {
      updateData['owner_note'] = note.trim();
    }
    if (paymentMethod != null && paymentMethod.isNotEmpty) {
      updateData['payment_method'] = paymentMethod;
    }

    await _client.from('rent_payments').update(updateData).inFilter('id', paymentIds);

    if (propertyId.isNotEmpty) {
      try {
        await _logActivity(propertyId, 'rent_approved', {
          'payment_ids': paymentIds,
          'count': paymentIds.length,
          'summary': summaryTitle,
        });
      } catch (e) {
        print('Error logging activity for bulk rent approval: $e');
      }

      try {
        final tenantId = await _getTenantId(propertyId);
        if (tenantId != null && tenantId.isNotEmpty) {
          await _createNotification(
            userId: tenantId,
            title: 'Payments Approved',
            body: '${paymentIds.length} payments have been approved: $summaryTitle',
            type: 'rent',
            relatedId: propertyId,
          );
        }
      } catch (e) {
        print('Error creating notification for bulk rent approval: $e');
      }
    }
  }

  Future<void> rejectRentPayment(String paymentId, String propertyId, String monthName, DateTime dueDate) async {
    await _client.from('rent_payments').update({
      'status': 'pending',
      'declared_at': null,
      'dispute_reason': null,
    }).eq('id', paymentId);

    await _logActivity(propertyId, 'rent_rejected', {
      'payment_id': paymentId,
      'month': monthName,
      'due_date': dueDate.toIso8601String(),
    });

    final tenantId = await _getTenantId(propertyId);
    if (tenantId != null && tenantId.isNotEmpty) {
      await _createNotification(
        userId: tenantId,
        title: 'Rent Payment Rejected',
        body: 'Landlord has rejected your rent declaration for $monthName. Please check the details.',
        type: 'rent',
        relatedId: propertyId,
      );
    }
  }

  Future<void> disputeRentPayment(String paymentId, String propertyId, String reason) async {
    await _client.from('rent_payments').update({
      'status': 'disputed',
      'dispute_reason': reason,
    }).eq('id', paymentId);

    await _logActivity(propertyId, 'rent_disputed', {
      'payment_id': paymentId,
      'reason': reason,
    });

    await _notifyPropertyManagers(
      propertyId: propertyId,
      title: 'Payment Disputed',
      body: 'Tenant has objected to a charge. Reason: $reason',
      type: 'rent',
      relatedId: propertyId,
    );
  }

  Future<void> setPaymentInvoice(
    String paymentId,
    String propertyId,
    String monthName,
    DateTime dueDate,
    double amount,
    String? invoiceUrl, {
    String currency = 'RSD',
    String? ownerNote,
    String? title,
    String? status,
    bool isAgencyApprovalPending = false,
  }) async {
    final isZero = amount == 0;
    final newStatus = status ?? (isZero ? 'paid' : (isAgencyApprovalPending ? 'declared' : 'pending'));

    // 1. Get payment details by paymentId
    final currentPayment = await _client.from('rent_payments').select('id, title, due_date').eq('id', paymentId).maybeSingle();

    final targetTitle = title ?? currentPayment?['title'] as String?;
    final targetDueDateStr = currentPayment?['due_date'] as String?;
    final originalDueDate = targetDueDateStr != null ? DateTime.parse(targetDueDateStr) : dueDate;

    if (currentPayment != null) {
      // 2. Direct Update target record
      await _client.from('rent_payments').update({
        'due_date': dueDate.toIso8601String(),
        'amount': amount,
        'currency': currency,
        'invoice_url': invoiceUrl,
        'status': newStatus,
        'dispute_reason': null,
        'owner_note': ownerNote,
      }).eq('id', paymentId);
    } else {
      // 2. If record doesn't exist by ID yet, upsert it!
      await _client.from('rent_payments').upsert({
        'id': paymentId,
        'property_id': propertyId,
        'title': targetTitle ?? 'Aidat',
        'due_date': dueDate.toIso8601String(),
        'amount': amount,
        'currency': currency,
        'invoice_url': invoiceUrl,
        'status': newStatus,
        'owner_note': ownerNote,
      });
    }

    // 3. Update ALL matching records for this property, title & month
    if (targetTitle != null && targetTitle.trim().isNotEmpty) {
      final startOfMonth = DateTime(originalDueDate.year, originalDueDate.month, 1).toIso8601String();
      final endOfMonth = DateTime(originalDueDate.year, originalDueDate.month + 1, 0, 23, 59, 59).toIso8601String();

      await _client.from('rent_payments').update({
        'due_date': dueDate.toIso8601String(),
        'amount': amount,
        'currency': currency,
        'invoice_url': invoiceUrl,
        'status': newStatus,
        'dispute_reason': null,
        'owner_note': ownerNote,
      })
      .eq('property_id', propertyId)
      .ilike('title', targetTitle.trim())
      .gte('due_date', startOfMonth)
      .lte('due_date', endOfMonth);
    }

    final isUploaded = invoiceUrl != null && (invoiceUrl.startsWith('http://') || invoiceUrl.startsWith('https://'));
    final logType = isUploaded ? 'invoice_uploaded' : 'invoice_entered';

    await _logActivity(propertyId, logType, {
      'payment_id': paymentId,
      'month': monthName,
      'amount': amount,
      'currency': currency,
      'due_date': dueDate.toIso8601String(),
      'is_agency_approval_pending': isAgencyApprovalPending,
    });

    if (isAgencyApprovalPending) {
      final agencyId = await _getAgencyId(propertyId);
      if (agencyId != null) {
        await _createNotification(
          userId: agencyId,
          title: 'Fatura Onayı Bekliyor',
          body: '$monthName dönemi için ${targetTitle ?? "fatura"} tutarı girildi ($amount $currency). Onayınız bekleniyor.',
          type: 'rent',
          relatedId: propertyId,
        );
      }
    } else {
      final tenantId = await _getTenantId(propertyId);
      if (tenantId != null) {
        await _createNotification(
          userId: tenantId,
          title: isZero ? 'Month Settled (0 Cost)' : 'New Bill Entered',
          body: isZero ? 'The costs for $monthName have been settled as 0.' : 'A new bill has been entered for $monthName. Amount: $amount $currency',
          type: 'rent',
          relatedId: propertyId,
        );
      }
    }
  }

  Future<void> approvePaymentInvoice(
    String paymentId,
    String propertyId,
    String monthName,
    DateTime dueDate, {
    String? title,
    double? amount,
    String? currency,
  }) async {
    await _client.from('rent_payments').update({
      'status': 'pending',
      'dispute_reason': null,
    }).eq('id', paymentId);

    if (title != null && title.trim().isNotEmpty) {
      final startOfMonth = DateTime(dueDate.year, dueDate.month, 1).toIso8601String();
      final endOfMonth = DateTime(dueDate.year, dueDate.month + 1, 0, 23, 59, 59).toIso8601String();

      await _client.from('rent_payments').update({
        'status': 'pending',
        'dispute_reason': null,
      })
      .eq('property_id', propertyId)
      .ilike('title', title.trim())
      .gte('due_date', startOfMonth)
      .lte('due_date', endOfMonth);
    }

    await _logActivity(propertyId, 'invoice_approved', {
      'payment_id': paymentId,
      'month': monthName,
      'amount': amount,
      'currency': currency ?? 'RSD',
      'due_date': dueDate.toIso8601String(),
    });

    final tenantId = await _getTenantId(propertyId);
    if (tenantId != null) {
      await _createNotification(
        userId: tenantId,
        title: 'New Bill Entered',
        body: '$monthName dönemi için ${title ?? "fatura"} tutarı onaylandı ($amount ${currency ?? "RSD"}). Ödeme yapabilirsiniz.',
        type: 'rent',
        relatedId: propertyId,
      );
    }

    final landlordId = await _getLandlordId(propertyId);
    if (landlordId != null) {
      await _createNotification(
        userId: landlordId,
        title: 'Fatura Onaylandı',
        body: '$monthName dönemi için girdiğiniz ${title ?? "fatura"} acente tarafından onaylandı ve kiracıya borç olarak yansıtıldı.',
        type: 'rent',
        relatedId: propertyId,
      );
    }
  }

  Future<void> rejectPaymentInvoice(
    String paymentId,
    String propertyId,
    String monthName,
    DateTime dueDate, {
    String? reason,
    String? title,
  }) async {
    await _client.from('rent_payments').update({
      'amount': 0,
      'invoice_url': null,
      'status': 'pending',
      'dispute_reason': reason,
      'owner_note': null,
    }).eq('id', paymentId);

    if (title != null && title.trim().isNotEmpty) {
      final startOfMonth = DateTime(dueDate.year, dueDate.month, 1).toIso8601String();
      final endOfMonth = DateTime(dueDate.year, dueDate.month + 1, 0, 23, 59, 59).toIso8601String();

      await _client.from('rent_payments').update({
        'amount': 0,
        'invoice_url': null,
        'status': 'pending',
        'dispute_reason': reason,
        'owner_note': null,
      })
      .eq('property_id', propertyId)
      .ilike('title', title.trim())
      .gte('due_date', startOfMonth)
      .lte('due_date', endOfMonth);
    }

    await _logActivity(propertyId, 'invoice_rejected', {
      'payment_id': paymentId,
      'month': monthName,
      'reason': reason,
      'due_date': dueDate.toIso8601String(),
    });

    final landlordId = await _getLandlordId(propertyId);
    if (landlordId != null) {
      await _createNotification(
        userId: landlordId,
        title: 'Fatura Reddedildi',
        body: '$monthName dönemi için girdiğiniz ${title ?? "fatura"} acente tarafından reddedildi.${reason != null && reason.trim().isNotEmpty ? " Gerekçe: $reason" : ""}',
        type: 'rent',
        relatedId: propertyId,
      );
    }
  }

  Future<void> addAdditionalDocument(String contractId, String name, String url) async {
    final data = await _client.from('contracts').select('additional_documents').eq('id', contractId).single();
    final List<dynamic> currentDocs = data['additional_documents'] ?? [];
    
    final newDoc = {
      'name': name,
      'url': url,
      'created_at': DateTime.now().toIso8601String(),
    };

    currentDocs.add(newDoc);

    await _client.from('contracts').update({
      'additional_documents': currentDocs,
    }).eq('id', contractId);
  }

  Future<void> deleteMainContract(String contractId) async {
    try {
      final contract = await _client.from('contracts').select('contract_url').eq('id', contractId).single();
      final url = contract['contract_url'] as String?;
      if (url != null) {
        final uri = Uri.parse(url);
        final pathParts = uri.pathSegments;
        final contractsIdx = pathParts.indexOf('contracts');
        if (contractsIdx != -1 && contractsIdx + 1 < pathParts.length) {
          final storagePath = pathParts.skip(contractsIdx + 1).join('/');
          await _client.storage.from('contracts').remove([storagePath]);
        }
      }
    } catch (_) {}

    await _client.from('contracts').update({
      'contract_url': null,
    }).eq('id', contractId);
  }

  Future<void> updateMainContractLocal(String contractId, String localPath) async {
    await _client.from('contracts').update({
      'contract_url': localPath,
    }).eq('id', contractId);
  }

  Future<void> uploadContractDocument(String contractId, String name, List<int> fileBytes, String extension) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('Not authenticated');

    final fileName = '${DateTime.now().millisecondsSinceEpoch}.$extension';
    final path = '${user.id}/additional_docs/$contractId/$fileName';

    await _client.storage.from('contracts').uploadBinary(path, Uint8List.fromList(fileBytes));
    final publicUrl = _client.storage.from('contracts').getPublicUrl(path);

    await addAdditionalDocument(contractId, name, publicUrl);
  }

  Future<void> deleteContractDocument(String contractId, ContractDocument doc) async {
    try {
      final uri = Uri.parse(doc.url);
      final pathParts = uri.pathSegments;
      final contractsIdx = pathParts.indexOf('contracts');
      if (contractsIdx != -1 && contractsIdx + 1 < pathParts.length) {
        final storagePath = pathParts.skip(contractsIdx + 1).join('/');
        await _client.storage.from('contracts').remove([storagePath]);
      }
    } catch (_) {}

    final data = await _client.from('contracts').select('additional_documents').eq('id', contractId).single();
    final List<dynamic> currentDocs = data['additional_documents'] ?? [];
    
    currentDocs.removeWhere((d) => d['url'] == doc.url);

    await _client.from('contracts').update({
      'additional_documents': currentDocs,
    }).eq('id', contractId);
  }

  Future<void> updateMainContract(String contractId, List<int> fileBytes, String extension) async {
    final user = _client.auth.currentUser;
    if (user == null) throw Exception('Not authenticated');

    final fileName = 'main_contract_${DateTime.now().millisecondsSinceEpoch}.$extension';
    final path = '${user.id}/contracts/$contractId/$fileName';

    await _client.storage.from('contracts').uploadBinary(path, Uint8List.fromList(fileBytes));
    final publicUrl = _client.storage.from('contracts').getPublicUrl(path);

    await _client.from('contracts').update({
      'contract_url': publicUrl,
    }).eq('id', contractId);
  }

  Stream<List<ActivityLog>> getActivityLogsStream(String propertyId) {
    return resilientStream(
      () => _client
          .from('activity_logs')
          .stream(primaryKey: ['id'])
          .eq('property_id', propertyId)
          .order('created_at', ascending: false)
          .cast<dynamic>()
          .map((data) => (data as List).map((json) => json as Map<String, dynamic>).toList())
          .map((data) {
        return data.map((json) => ActivityLog.fromJson(json as Map<String, dynamic>)).toList();
      }),
      debugName: 'getActivityLogsStream($propertyId)',
    );
  }

  Future<void> addManualActivityNote({
    required String propertyId,
    required String note,
    required DateTime date,
  }) async {
    final user = _client.auth.currentUser;
    final now = DateTime.now();
    final isToday = date.year == now.year && date.month == now.month && date.day == now.day;
    final logDate = isToday ? now : DateTime(date.year, date.month, date.day, now.hour, now.minute, now.second);

    await _client.from('activity_logs').insert({
      'property_id': propertyId,
      'user_id': user?.id,
      'type': 'manual_note',
      'metadata': {
        'note': note.trim(),
      },
      'created_at': logDate.toUtc().toIso8601String(),
    });
  }

  Future<void> updateManualActivityNote({
    required String logId,
    required String note,
    required DateTime date,
  }) async {
    final now = DateTime.now();
    final isToday = date.year == now.year && date.month == now.month && date.day == now.day;
    final logDate = isToday ? now : DateTime(date.year, date.month, date.day, now.hour, now.minute, now.second);

    await _client.from('activity_logs').update({
      'metadata': {
        'note': note.trim(),
      },
      'created_at': logDate.toUtc().toIso8601String(),
    }).eq('id', logId);
  }

  Future<void> deleteManualActivityNote(String logId) async {
    await _client.from('activity_logs').delete().eq('id', logId);
  }

  Future<void> _logActivity(String propertyId, String type, Map<String, dynamic> metadata) async {
    final user = _client.auth.currentUser;
    await _client.from('activity_logs').insert({
      'property_id': propertyId,
      'user_id': user?.id,
      'type': type,
      'metadata': metadata,
    });
  }

  Future<void> _createNotification({
    required String userId,
    required String title,
    required String body,
    required String type,
    String? relatedId,
  }) async {
    final currentUser = _client.auth.currentUser;
    if (currentUser?.id == userId) return;

    await _client.from('notifications').insert({
      'user_id': userId,
      'title': title,
      'body': body,
      'type': type,
      'related_id': relatedId,
    });
  }

  Future<void> _notifyPropertyManagers({
    required String propertyId,
    required String title,
    required String body,
    required String type,
    String? relatedId,
  }) async {
    final landlordId = await _getLandlordId(propertyId);
    if (landlordId != null && landlordId.isNotEmpty) {
      await _createNotification(
        userId: landlordId,
        title: title,
        body: body,
        type: type,
        relatedId: relatedId,
      );
    }
    final agencyId = await _getAgencyId(propertyId);
    if (agencyId != null && agencyId.isNotEmpty && agencyId != landlordId) {
      await _createNotification(
        userId: agencyId,
        title: title,
        body: body,
        type: type,
        relatedId: relatedId,
      );
    }
  }

  Future<String?> _getAgencyId(String propertyId) async {
    try {
      final data = await _client.from('properties').select('agency_id').eq('id', propertyId).maybeSingle();
      return data?['agency_id'] as String?;
    } catch (_) {
      return null;
    }
  }

  Future<String?> _getLandlordId(String propertyId) async {
    try {
      final data = await _client.from('properties').select('landlord_id').eq('id', propertyId).maybeSingle();
      return data?['landlord_id'] as String?;
    } catch (_) {
      return null;
    }
  }

  Future<String?> _getTenantId(String propertyId) async {
    try {
      final data = await _client.from('properties').select('tenant_id').eq('id', propertyId).maybeSingle();
      return data?['tenant_id'] as String?;
    } catch (_) {
      return null;
    }
  }

  Future<String?> _getCounterpartyId(Map<String, dynamic> contractData) async {
    final user = _client.auth.currentUser;
    if (user == null) return null;

    String? targetUserId = user.id == contractData['landlord_id'] ? contractData['tenant_id'] : contractData['landlord_id'];

    if (targetUserId == null && contractData['invitee_email'] != null) {
      try {
        final profileData = await _client.from('profiles').select('id').eq('email', contractData['invitee_email']).maybeSingle();
        if (profileData != null) {
          targetUserId = profileData['id'] as String;
        }
      } catch (e) {
        print('DEBUG: Could not find profile for invitee_email: ${contractData['invitee_email']}');
      }
    }
    
    return targetUserId;
  }

  /// Bind current user's profile to an agency referral code (e.g. agency_ref_axia-exclusive)
  Future<Map<String, dynamic>?> bindAgencyReferralCode(String rawToken) async {
    final user = _client.auth.currentUser;
    if (user == null) return null;

    final token = extractToken(rawToken);
    if (token.isEmpty) return null;

    String agencyCode = token;
    String? agencyName;
    String? website;

    try {
      // 1. Search in agency_referral_partners table by slug or referral_code
      try {
        final partnerRes = await _client
            .from('agency_referral_partners')
            .select('*')
            .or('slug.ilike.$token,referral_code.ilike.$token')
            .maybeSingle();

        if (partnerRes != null) {
          agencyCode = partnerRes['referral_code'] ?? partnerRes['slug'] ?? token;
          agencyName = partnerRes['agency_name'] as String?;
          website = partnerRes['website'] as String?;
        }
      } catch (e) {
        debugPrint('agency_referral_partners lookup warning: $e');
      }

      // 2. Update user profile with referred_by_agency_code
      try {
        await _client.from('profiles').update({
          'referred_by_agency_code': agencyCode,
        }).eq('id', user.id);
      } catch (dbErr) {
        debugPrint('Profiles table update warning (using metadata fallback): $dbErr');
      }

      // 3. Always update user_metadata as robust fallback
      try {
        await _client.auth.updateUser(
          UserAttributes(data: {'referred_by_agency_code': agencyCode}),
        );
      } catch (metaErr) {
        debugPrint('User metadata update error: $metaErr');
      }

      return {
        'agency_name': agencyName ?? agencyCode,
        'referral_code': agencyCode,
        'website': website,
      };
    } catch (e) {
      debugPrint('Error binding agency referral code: $e');
      return {
        'agency_name': agencyCode,
        'referral_code': agencyCode,
        'website': null,
      };
    }
  }

  /// Get active agency referral info for the current user
  Future<Map<String, dynamic>?> getAgencyReferralInfo() async {
    final user = _client.auth.currentUser;
    if (user == null) return null;

    try {
      // 1. Check user profile's referred_by_agency_code or user_metadata
      String? code;
      String? userEmail = user.email;

      try {
        final profile = await _client
            .from('profiles')
            .select('referred_by_agency_code, email')
            .eq('id', user.id)
            .maybeSingle();

        code = profile?['referred_by_agency_code'] as String?;
        if (profile?['email'] != null) {
          userEmail = profile!['email'] as String;
        }
      } catch (e) {
        debugPrint('Profile select error: $e');
      }

      // Fallback to user_metadata if profile column not found or null
      code ??= user.userMetadata?['referred_by_agency_code'] as String?;

      if (code != null && code.isNotEmpty) {
        String agencyName = code;
        String? city;
        String? website;

        try {
          final partner = await _client
              .from('agency_referral_partners')
              .select('agency_name, referral_code, slug, city, website')
              .or('slug.ilike.$code,referral_code.ilike.$code')
              .maybeSingle();

          if (partner != null) {
            agencyName = partner['agency_name'] ?? code;
            city = partner['city'] as String?;
            website = partner['website'] as String?;
          }
        } catch (e) {
          debugPrint('Partner lookup error: $e');
        }

        return {
          'agency_name': agencyName,
          'referral_code': code,
          'city': city,
          'website': website,
          'is_managed': false,
        };
      }

      // 2. Check properties table where user is landlord_id or tenant_id and agency_id IS NOT NULL
      final prop = await _client
          .from('properties')
          .select('agency_id, profiles!agency_id(company_name, full_name)')
          .or('landlord_id.eq.${user.id},tenant_id.eq.${user.id}')
          .not('agency_id', 'is', null)
          .limit(1)
          .maybeSingle();

      if (prop != null && prop['agency_id'] != null) {
        final agencyProfile = prop['profiles'];
        final name = agencyProfile?['company_name'] ?? agencyProfile?['full_name'] ?? 'Emlak Acentesi';
        return {
          'agency_name': name,
          'referral_code': 'Acente Yönetiminde Mülk',
          'is_managed': true,
        };
      }

      // 3. Check contracts table where user is tenant_id or invitee_email
      if (userEmail != null && userEmail.isNotEmpty) {
        final contracts = await _client
            .from('contracts')
            .select('id, property_id, properties!inner(agency_id, profiles!agency_id(company_name, full_name))')
            .or('tenant_id.eq.${user.id},invitee_email.ilike.$userEmail')
            .limit(10);

        final contractsList = contracts as List;
        for (final c in contractsList) {
            final propData = c['properties'];
            if (propData != null && propData['agency_id'] != null) {
              final agencyProfile = propData['profiles'];
              final name = agencyProfile?['company_name'] ?? agencyProfile?['full_name'] ?? 'Emlak Acentesi';
              return {
                'agency_name': name,
                'referral_code': 'Acente Yönetiminde Mülk',
                'is_managed': true,
              };
            }
          }
        }

      return null;
    } catch (e) {
      debugPrint('Error fetching agency referral info: $e');
      return null;
    }
  }

  /// Fetches unique landlords and tenants managed by the current agency
  Future<List<AgencyContact>> getAgencyContacts() async {
    final user = _client.auth.currentUser;
    if (user == null) return [];

    final Map<String, AgencyContact> contactsMap = {};

    try {
      // 1. Fetch properties managed by this agency
      final propsRes = await _client
          .from('properties')
          .select('id, name, title, address, landlord_name, landlord_email, landlord_phone')
          .eq('agency_id', user.id);

      final Map<String, String> propNames = {};
      final Map<String, int> landlordPropCounts = {};

      for (final p in propsRes) {
        final propId = p['id'] as String;
        final propName = (p['name'] ?? p['title'] ?? p['address'] ?? 'Mülk') as String;
        propNames[propId] = propName;

        final lName = (p['landlord_name'] as String?)?.trim();
        final lEmail = (p['landlord_email'] as String?)?.trim();

        if (lName != null && lName.isNotEmpty) {
          final key = (lEmail != null && lEmail.isNotEmpty)
              ? 'landlord_${lEmail.toLowerCase()}'
              : 'landlord_${lName.toLowerCase()}';
          landlordPropCounts[key] = (landlordPropCounts[key] ?? 0) + 1;
        }
      }

      for (final p in propsRes) {
        final lName = (p['landlord_name'] as String?)?.trim();
        final lEmail = (p['landlord_email'] as String?)?.trim();
        final lPhone = (p['landlord_phone'] as String?)?.trim();

        if (lName != null && lName.isNotEmpty) {
          final key = (lEmail != null && lEmail.isNotEmpty)
              ? 'landlord_${lEmail.toLowerCase()}'
              : 'landlord_${lName.toLowerCase()}';
          final count = landlordPropCounts[key] ?? 1;
          final summary = count > 1 ? '$count Mülk Sahibi' : (p['name'] ?? p['title'] ?? 'Mülk');

          contactsMap[key] = AgencyContact(
            name: lName,
            email: lEmail,
            phone: lPhone,
            role: AgencyContactRole.landlord,
            propertySummary: summary,
            propertyId: p['id'] as String?,
          );
        }
      }

      // 2. Fetch property_owners for agency's properties
      final propIds = propsRes.map((p) => p['id'] as String).toList();
      if (propIds.isNotEmpty) {
        final ownersRes = await _client
            .from('property_owners')
            .select('*')
            .inFilter('property_id', propIds);

        for (final o in ownersRes) {
          final owner = PropertyOwner.fromJson(o);
          final displayName = owner.displayName.trim();
          if (displayName.isNotEmpty) {
            final key = (owner.email != null && owner.email!.isNotEmpty)
                ? 'landlord_${owner.email!.toLowerCase()}'
                : 'landlord_${displayName.toLowerCase()}';

            final current = contactsMap[key];
            contactsMap[key] = AgencyContact(
              name: displayName,
              email: owner.email ?? current?.email,
              phone: owner.phone ?? current?.phone,
              idNumber: owner.idNumber ?? current?.idNumber,
              role: AgencyContactRole.landlord,
              propertySummary: current?.propertySummary ?? propNames[owner.propertyId],
              propertyId: owner.propertyId ?? current?.propertyId,
              isCompany: owner.isCompany,
              companyName: owner.companyName,
              pib: owner.pib,
              representativeName: owner.representativeName,
            );
          }
        }

        // 3. Fetch tenants from contracts
        final contractsRes = await _client
            .from('contracts')
            .select('id, property_id, tenant_name, invitee_email, tenant_phone, tenant_id_number, status')
            .inFilter('property_id', propIds);

        for (final c in contractsRes) {
          final tName = (c['tenant_name'] as String?)?.trim();
          final tEmail = (c['invitee_email'] as String?)?.trim();
          final tPhone = (c['tenant_phone'] as String?)?.trim();
          final tIdNumber = (c['tenant_id_number'] as String?)?.trim();
          final propId = c['property_id'] as String?;
          final propName = propId != null ? propNames[propId] : null;

          if ((tName != null && tName.isNotEmpty) || (tEmail != null && tEmail.isNotEmpty)) {
            final key = (tEmail != null && tEmail.isNotEmpty)
                ? 'tenant_${tEmail.toLowerCase()}'
                : 'tenant_${tName?.toLowerCase()}';

            final summary = propName != null ? '$propName Kiracısı' : 'Kiracı';

            contactsMap[key] = AgencyContact(
              name: (tName != null && tName.isNotEmpty) ? tName : (tEmail ?? 'Kiracı'),
              email: tEmail,
              phone: tPhone,
              idNumber: tIdNumber,
              role: AgencyContactRole.tenant,
              propertySummary: summary,
              propertyId: propId,
            );
          }
        }
      }
    } catch (e) {
      debugPrint('Error fetching agency contacts: $e');
    }

    final list = contactsMap.values.toList();
    list.sort((a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()));
    return list;
  }
}
