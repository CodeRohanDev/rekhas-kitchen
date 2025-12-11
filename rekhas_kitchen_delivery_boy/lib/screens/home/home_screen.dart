import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:rekhas_kitchen_delivery_boy/providers/delivery_provider.dart';
import 'package:rekhas_kitchen_delivery_boy/services/order_service.dart';
import 'package:rekhas_kitchen_delivery_boy/models/order_model.dart';
import 'package:rekhas_kitchen_delivery_boy/utils/constants.dart';
import 'package:rekhas_kitchen_delivery_boy/screens/auth/login_screen.dart';
import 'package:rekhas_kitchen_delivery_boy/screens/orders/active_order_screen.dart';
import 'package:rekhas_kitchen_delivery_boy/screens/orders/available_orders_screen.dart';
import 'package:rekhas_kitchen_delivery_boy/screens/earnings/earnings_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _orderService = OrderService();
  Map<String, dynamic> _earnings = {};

  @override
  void initState() {
    super.initState();
    _loadEarnings();
  }

  Future<void> _loadEarnings() async {
    final deliveryId = context.read<DeliveryProvider>().deliveryId;
    final earnings = await _orderService.getEarningsSummary(deliveryId);
    setState(() => _earnings = earnings);
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<DeliveryProvider>();
    final partner = provider.partner;

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(partner?.name ?? 'Delivery Partner'),
            Text(
              partner?.vehicleNumber ?? '',
              style: AppTextStyles.bodySmall.copyWith(color: Colors.white70),
            ),
          ],
        ),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadEarnings,
          ),
          PopupMenuButton(
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'earnings',
                child: Row(
                  children: [
                    Icon(Icons.account_balance_wallet),
                    SizedBox(width: 8),
                    Text('Earnings'),
                  ],
                ),
              ),
              const PopupMenuItem(
                value: 'logout',
                child: Row(
                  children: [
                    Icon(Icons.logout, color: AppColors.error),
                    SizedBox(width: 8),
                    Text('Logout', style: TextStyle(color: AppColors.error)),
                  ],
                ),
              ),
            ],
            onSelected: (value) async {
              if (value == 'logout') {
                await provider.logout();
                if (mounted) {
                  Navigator.of(context).pushReplacement(
                    MaterialPageRoute(builder: (_) => const LoginScreen()),
                  );
                }
              } else if (value == 'earnings') {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const EarningsScreen()),
                );
              }
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadEarnings,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Online/Offline Toggle
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  child: Row(
                    children: [
                      Container(
                        width: 12,
                        height: 12,
                        decoration: BoxDecoration(
                          color: provider.isOnline ? AppColors.online : AppColors.offline,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: AppSpacing.md),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              provider.isOnline ? 'You are Online' : 'You are Offline',
                              style: AppTextStyles.h3,
                            ),
                            Text(
                              provider.isOnline 
                                  ? 'Ready to accept orders' 
                                  : 'Go online to receive orders',
                              style: AppTextStyles.bodySmall,
                            ),
                          ],
                        ),
                      ),
                      Switch(
                        value: provider.isOnline,
                        onChanged: (_) => provider.toggleOnlineStatus(),
                        activeColor: AppColors.online,
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: AppSpacing.lg),

              // Today's Stats
              Text("Today's Summary", style: AppTextStyles.h3),
              const SizedBox(height: AppSpacing.sm),
              Row(
                children: [
                  Expanded(
                    child: _StatCard(
                      icon: Icons.delivery_dining,
                      label: 'Deliveries',
                      value: '${_earnings['todayDeliveries'] ?? 0}',
                      color: AppColors.primary,
                    ),
                  ),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: _StatCard(
                      icon: Icons.currency_rupee,
                      label: 'Earnings',
                      value: '₹${(_earnings['todayEarnings'] ?? 0).toStringAsFixed(0)}',
                      color: AppColors.success,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: AppSpacing.lg),

              // Active Order Section
              Text('Active Order', style: AppTextStyles.h3),
              const SizedBox(height: AppSpacing.sm),
              StreamBuilder<OrderModel?>(
                stream: _orderService.streamAssignedOrder(provider.deliveryId),
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Card(
                      child: Padding(
                        padding: EdgeInsets.all(AppSpacing.lg),
                        child: Center(child: CircularProgressIndicator()),
                      ),
                    );
                  }

                  final order = snapshot.data;
                  if (order == null) {
                    return Card(
                      child: Padding(
                        padding: const EdgeInsets.all(AppSpacing.lg),
                        child: Column(
                          children: [
                            const Icon(
                              Icons.inbox,
                              size: 48,
                              color: AppColors.textSecondary,
                            ),
                            const SizedBox(height: AppSpacing.sm),
                            Text(
                              'No active order',
                              style: AppTextStyles.bodyMedium.copyWith(
                                color: AppColors.textSecondary,
                              ),
                            ),
                            if (provider.isOnline) ...[
                              const SizedBox(height: AppSpacing.md),
                              ElevatedButton(
                                onPressed: () {
                                  Navigator.of(context).push(
                                    MaterialPageRoute(
                                      builder: (_) => const AvailableOrdersScreen(),
                                    ),
                                  );
                                },
                                child: const Text('View Available Orders'),
                              ),
                            ],
                          ],
                        ),
                      ),
                    );
                  }

                  return _ActiveOrderCard(
                    order: order,
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => ActiveOrderScreen(order: order),
                        ),
                      );
                    },
                  );
                },
              ),

              const SizedBox(height: AppSpacing.lg),

              // Quick Actions
              if (provider.isOnline) ...[
                Text('Quick Actions', style: AppTextStyles.h3),
                const SizedBox(height: AppSpacing.sm),
                Row(
                  children: [
                    Expanded(
                      child: _ActionCard(
                        icon: Icons.list_alt,
                        label: 'Available Orders',
                        onTap: () {
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (_) => const AvailableOrdersScreen(),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: _ActionCard(
                        icon: Icons.account_balance_wallet,
                        label: 'Earnings',
                        onTap: () {
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (_) => const EarningsScreen(),
                            ),
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;

  const _StatCard({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Column(
          children: [
            Icon(icon, color: color, size: 32),
            const SizedBox(height: AppSpacing.sm),
            Text(value, style: AppTextStyles.h2.copyWith(color: color)),
            Text(label, style: AppTextStyles.bodySmall),
          ],
        ),
      ),
    );
  }
}

class _ActionCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _ActionCard({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppBorderRadius.md),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            children: [
              Icon(icon, color: AppColors.primary, size: 32),
              const SizedBox(height: AppSpacing.sm),
              Text(label, style: AppTextStyles.bodyMedium),
            ],
          ),
        ),
      ),
    );
  }
}

class _ActiveOrderCard extends StatelessWidget {
  final OrderModel order;
  final VoidCallback onTap;

  const _ActiveOrderCard({required this.order, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: AppColors.primaryLight,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppBorderRadius.md),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '#${order.orderId.substring(0, 8).toUpperCase()}',
                    style: AppTextStyles.h3,
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AppSpacing.sm,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: order.status == 'ready' ? Colors.purple : AppColors.primary,
                      borderRadius: BorderRadius.circular(AppBorderRadius.sm),
                    ),
                    child: Text(
                      order.statusDisplay,
                      style: AppTextStyles.bodySmall.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.sm),
              Row(
                children: [
                  const Icon(Icons.restaurant, size: 16),
                  const SizedBox(width: 4),
                  Text(order.outletName, style: AppTextStyles.bodyMedium),
                ],
              ),
              const SizedBox(height: 4),
              Row(
                children: [
                  const Icon(Icons.location_on, size: 16),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      order.deliveryAddress.fullAddress,
                      style: AppTextStyles.bodySmall,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.md),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: onTap,
                  child: Text(
                    order.status == 'ready' ? 'Pick Up Order' : 'View Details',
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
