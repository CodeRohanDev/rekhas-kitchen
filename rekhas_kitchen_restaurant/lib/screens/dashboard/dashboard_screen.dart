import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:rekhas_kitchen_restaurant/providers/staff_provider.dart';
import 'package:rekhas_kitchen_restaurant/services/order_service.dart';
import 'package:rekhas_kitchen_restaurant/models/order_model.dart';
import 'package:rekhas_kitchen_restaurant/utils/constants.dart';
import 'package:rekhas_kitchen_restaurant/screens/auth/login_screen.dart';
import 'package:rekhas_kitchen_restaurant/screens/orders/order_detail_screen.dart';
import 'package:rekhas_kitchen_restaurant/screens/orders/order_history_screen.dart';
import 'package:rekhas_kitchen_restaurant/screens/menu/menu_management_screen.dart';
import 'package:intl/intl.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final _orderService = OrderService();
  int _selectedIndex = 0;
  Map<String, dynamic> _dailySummary = {};

  @override
  void initState() {
    super.initState();
    _loadDailySummary();
  }

  Future<void> _loadDailySummary() async {
    final outletId = context.read<StaffProvider>().outletId;
    final summary = await _orderService.getDailySummary(outletId);
    setState(() => _dailySummary = summary);
  }

  @override
  Widget build(BuildContext context) {
    final staff = context.watch<StaffProvider>().staff;
    final outletId = staff?.outletId ?? '';

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text("Rekha's Kitchen"),
            Text(
              '${staff?.name ?? ''} • ${staff?.role.toUpperCase() ?? ''}',
              style: AppTextStyles.bodySmall,
            ),
          ],
        ),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadDailySummary,
          ),
          PopupMenuButton(
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'history',
                child: Row(
                  children: [
                    Icon(Icons.history),
                    SizedBox(width: 8),
                    Text('Order History'),
                  ],
                ),
              ),
              if (staff?.permissions.manageInventory ?? false)
                const PopupMenuItem(
                  value: 'menu',
                  child: Row(
                    children: [
                      Icon(Icons.restaurant_menu),
                      SizedBox(width: 8),
                      Text('Menu Management'),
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
                await context.read<StaffProvider>().logout();
                if (mounted) {
                  Navigator.of(context).pushReplacement(
                    MaterialPageRoute(builder: (_) => const LoginScreen()),
                  );
                }
              } else if (value == 'history') {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const OrderHistoryScreen()),
                );
              } else if (value == 'menu') {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const MenuManagementScreen()),
                );
              }
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Daily Summary
          Container(
            padding: const EdgeInsets.all(AppSpacing.md),
            color: AppColors.primaryLight,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildSummaryItem(
                  'Orders',
                  '${_dailySummary['totalOrders'] ?? 0}',
                  Icons.receipt_long,
                ),
                _buildSummaryItem(
                  'Completed',
                  '${_dailySummary['completedOrders'] ?? 0}',
                  Icons.check_circle,
                  color: AppColors.success,
                ),
                _buildSummaryItem(
                  'Pending',
                  '${_dailySummary['pendingOrders'] ?? 0}',
                  Icons.pending,
                  color: Colors.orange,
                ),
                _buildSummaryItem(
                  'Revenue',
                  '₹${(_dailySummary['totalRevenue'] ?? 0).toStringAsFixed(0)}',
                  Icons.currency_rupee,
                  color: AppColors.primary,
                ),
              ],
            ),
          ),

          // Status Tabs
          Container(
            color: Colors.white,
            child: Row(
              children: [
                _buildTab('New', 0, Colors.orange),
                _buildTab('Preparing', 1, AppColors.primary),
                _buildTab('Ready', 2, Colors.purple),
              ],
            ),
          ),

          // Orders List
          Expanded(
            child: _buildOrdersList(outletId),
          ),
        ],
      ),
    );
  }

  Widget _buildSummaryItem(String label, String value, IconData icon, {Color? color}) {
    return Column(
      children: [
        Icon(icon, color: color ?? AppColors.textSecondary, size: 24),
        const SizedBox(height: 4),
        Text(
          value,
          style: AppTextStyles.h3.copyWith(color: color ?? AppColors.textPrimary),
        ),
        Text(label, style: AppTextStyles.bodySmall),
      ],
    );
  }

  Widget _buildTab(String label, int index, Color color) {
    final isSelected = _selectedIndex == index;
    return Expanded(
      child: InkWell(
        onTap: () => setState(() => _selectedIndex = index),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: AppSpacing.md),
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                color: isSelected ? color : Colors.transparent,
                width: 3,
              ),
            ),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: AppTextStyles.bodyMedium.copyWith(
              color: isSelected ? color : AppColors.textSecondary,
              fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildOrdersList(String outletId) {
    final statuses = [
      ['pending', 'confirmed'],
      ['preparing'],
      ['ready'],
    ];

    return StreamBuilder<List<OrderModel>>(
      stream: _orderService.streamIncomingOrders(outletId),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }

        if (!snapshot.hasData || snapshot.data!.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.inbox, size: 64, color: AppColors.textSecondary),
                const SizedBox(height: AppSpacing.md),
                Text('No orders', style: AppTextStyles.h3),
                Text(
                  'New orders will appear here',
                  style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary),
                ),
              ],
            ),
          );
        }

        final filteredOrders = snapshot.data!
            .where((o) => statuses[_selectedIndex].contains(o.status))
            .toList();

        if (filteredOrders.isEmpty) {
          return Center(
            child: Text(
              'No orders in this status',
              style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary),
            ),
          );
        }

        return RefreshIndicator(
          onRefresh: _loadDailySummary,
          child: ListView.builder(
            padding: const EdgeInsets.all(AppSpacing.md),
            itemCount: filteredOrders.length,
            itemBuilder: (context, index) {
              return _OrderCard(
                order: filteredOrders[index],
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => OrderDetailScreen(order: filteredOrders[index]),
                    ),
                  );
                },
              );
            },
          ),
        );
      },
    );
  }
}

class _OrderCard extends StatelessWidget {
  final OrderModel order;
  final VoidCallback onTap;

  const _OrderCard({required this.order, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final timeAgo = _getTimeAgo(order.createdAt);

    return Card(
      margin: const EdgeInsets.only(bottom: AppSpacing.md),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppBorderRadius.md),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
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
                      color: OrderStatusColors.getColor(order.status).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(AppBorderRadius.sm),
                    ),
                    child: Text(
                      order.statusDisplay,
                      style: AppTextStyles.bodySmall.copyWith(
                        color: OrderStatusColors.getColor(order.status),
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.sm),

              // Items
              Text(
                '${order.totalItemCount} items • ₹${order.breakdown.total.toStringAsFixed(0)}',
                style: AppTextStyles.bodyMedium,
              ),
              const SizedBox(height: 4),
              Text(
                order.items.map((i) => '${i.qty}x ${i.name}').join(', '),
                style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),

              const SizedBox(height: AppSpacing.sm),
              const Divider(),

              // Footer
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Icon(
                        order.payment.method == 'cod' ? Icons.money : Icons.account_balance_wallet,
                        size: 16,
                        color: AppColors.textSecondary,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        order.payment.method.toUpperCase(),
                        style: AppTextStyles.bodySmall,
                      ),
                    ],
                  ),
                  Text(
                    timeAgo,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: order.status == 'pending' ? Colors.orange : AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _getTimeAgo(DateTime dateTime) {
    final diff = DateTime.now().difference(dateTime);
    if (diff.inMinutes < 1) return 'Just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    return DateFormat('MMM d, h:mm a').format(dateTime);
  }
}
