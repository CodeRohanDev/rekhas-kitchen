import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:rekhas_kitchen_delivery_boy/providers/delivery_provider.dart';
import 'package:rekhas_kitchen_delivery_boy/services/order_service.dart';
import 'package:rekhas_kitchen_delivery_boy/models/order_model.dart';
import 'package:rekhas_kitchen_delivery_boy/utils/constants.dart';

class EarningsScreen extends StatefulWidget {
  const EarningsScreen({super.key});

  @override
  State<EarningsScreen> createState() => _EarningsScreenState();
}

class _EarningsScreenState extends State<EarningsScreen> {
  final _orderService = OrderService();
  Map<String, dynamic> _earnings = {};
  List<OrderModel> _history = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    
    try {
      final deliveryId = context.read<DeliveryProvider>().deliveryId;
      final earnings = await _orderService.getEarningsSummary(deliveryId);
      final history = await _orderService.getDeliveryHistory(deliveryId, limit: 20);
      
      setState(() {
        _earnings = earnings;
        _history = history;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Earnings'),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadData,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Today's Earnings
                    Card(
                      color: AppColors.primary,
                      child: Padding(
                        padding: const EdgeInsets.all(AppSpacing.lg),
                        child: Column(
                          children: [
                            const Text(
                              "Today's Earnings",
                              style: TextStyle(color: Colors.white70),
                            ),
                            const SizedBox(height: AppSpacing.sm),
                            Text(
                              '₹${(_earnings['todayEarnings'] ?? 0).toStringAsFixed(0)}',
                              style: AppTextStyles.h1.copyWith(
                                color: Colors.white,
                                fontSize: 36,
                              ),
                            ),
                            const SizedBox(height: AppSpacing.sm),
                            Text(
                              '${_earnings['todayDeliveries'] ?? 0} deliveries',
                              style: const TextStyle(color: Colors.white70),
                            ),
                          ],
                        ),
                      ),
                    ),

                    const SizedBox(height: AppSpacing.lg),

                    // Weekly Summary
                    Text('This Week', style: AppTextStyles.h3),
                    const SizedBox(height: AppSpacing.sm),
                    Row(
                      children: [
                        Expanded(
                          child: Card(
                            child: Padding(
                              padding: const EdgeInsets.all(AppSpacing.md),
                              child: Column(
                                children: [
                                  const Icon(Icons.delivery_dining, color: AppColors.primary),
                                  const SizedBox(height: AppSpacing.sm),
                                  Text(
                                    '${_earnings['weekDeliveries'] ?? 0}',
                                    style: AppTextStyles.h2,
                                  ),
                                  Text('Deliveries', style: AppTextStyles.bodySmall),
                                ],
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Card(
                            child: Padding(
                              padding: const EdgeInsets.all(AppSpacing.md),
                              child: Column(
                                children: [
                                  const Icon(Icons.currency_rupee, color: AppColors.success),
                                  const SizedBox(height: AppSpacing.sm),
                                  Text(
                                    '₹${(_earnings['weekEarnings'] ?? 0).toStringAsFixed(0)}',
                                    style: AppTextStyles.h2.copyWith(color: AppColors.success),
                                  ),
                                  Text('Earnings', style: AppTextStyles.bodySmall),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: AppSpacing.lg),

                    // Delivery History
                    Text('Recent Deliveries', style: AppTextStyles.h3),
                    const SizedBox(height: AppSpacing.sm),

                    if (_history.isEmpty)
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(AppSpacing.lg),
                          child: Center(
                            child: Text(
                              'No deliveries yet',
                              style: AppTextStyles.bodyMedium.copyWith(
                                color: AppColors.textSecondary,
                              ),
                            ),
                          ),
                        ),
                      )
                    else
                      ...(_history.map((order) => _DeliveryHistoryCard(order: order))),
                  ],
                ),
              ),
            ),
    );
  }
}

class _DeliveryHistoryCard extends StatelessWidget {
  final OrderModel order;

  const _DeliveryHistoryCard({required this.order});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: AppSpacing.sm),
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: AppColors.success.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(AppBorderRadius.sm),
              ),
              child: const Icon(
                Icons.check_circle,
                color: AppColors.success,
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '#${order.orderId.substring(0, 8).toUpperCase()}',
                    style: AppTextStyles.bodyMedium.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    order.outletName,
                    style: AppTextStyles.bodySmall,
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  '+₹${order.breakdown.deliveryFee.toStringAsFixed(0)}',
                  style: AppTextStyles.bodyMedium.copyWith(
                    color: AppColors.success,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text(
                  DateFormat('MMM d, h:mm a').format(order.createdAt),
                  style: AppTextStyles.bodySmall,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
