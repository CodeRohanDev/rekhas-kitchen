import 'package:flutter/material.dart';
import 'package:rekhas_kitchen_customer/services/order_service.dart';
import 'package:rekhas_kitchen_customer/models/order_model.dart';
import 'package:rekhas_kitchen_customer/utils/constants.dart';
import 'package:rekhas_kitchen_customer/screens/home/home_screen.dart';

class OrderTrackingScreen extends StatefulWidget {
  final String orderId;

  const OrderTrackingScreen({
    super.key,
    required this.orderId,
  });

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  final _orderService = OrderService();

  final List<_OrderStatus> _statuses = [
    _OrderStatus('pending', 'Order Placed', Icons.receipt_long),
    _OrderStatus('confirmed', 'Order Confirmed', Icons.check_circle),
    _OrderStatus('preparing', 'Preparing', Icons.restaurant),
    _OrderStatus('ready', 'Ready for Pickup', Icons.inventory),
    _OrderStatus('picked_up', 'Out for Delivery', Icons.delivery_dining),
    _OrderStatus('delivered', 'Delivered', Icons.done_all),
  ];

  int _getStatusIndex(String status) {
    return _statuses.indexWhere((s) => s.key == status);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Track Order'),
        leading: IconButton(
          icon: const Icon(Icons.close),
          onPressed: () {
            Navigator.of(context).pushAndRemoveUntil(
              MaterialPageRoute(builder: (_) => const HomeScreen()),
              (route) => false,
            );
          },
        ),
      ),
      body: StreamBuilder<OrderModel?>(
        stream: _orderService.streamOrder(widget.orderId),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (!snapshot.hasData || snapshot.data == null) {
            return const Center(child: Text('Order not found'));
          }

          final order = snapshot.data!;
          final currentStatusIndex = _getStatusIndex(order.status);

          return SingleChildScrollView(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Order Info Card
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(AppSpacing.lg),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'Order #${widget.orderId.substring(0, 8).toUpperCase()}',
                              style: AppTextStyles.h3,
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.sm,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: _getStatusColor(order.status).withValues(alpha: 0.1),
                                borderRadius: BorderRadius.circular(AppBorderRadius.sm),
                              ),
                              child: Text(
                                order.status.toUpperCase(),
                                style: AppTextStyles.bodySmall.copyWith(
                                  color: _getStatusColor(order.status),
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: AppSpacing.md),
                        Row(
                          children: [
                            const Icon(Icons.restaurant, size: 18),
                            const SizedBox(width: AppSpacing.sm),
                            Text(order.outletName, style: AppTextStyles.bodyMedium),
                          ],
                        ),
                        const SizedBox(height: AppSpacing.sm),
                        Row(
                          children: [
                            const Icon(Icons.location_on, size: 18),
                            const SizedBox(width: AppSpacing.sm),
                            Expanded(
                              child: Text(
                                order.deliveryAddress.fullAddress,
                                style: AppTextStyles.bodySmall.copyWith(
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: AppSpacing.lg),

                // Status Timeline
                Text('Order Status', style: AppTextStyles.h3),
                const SizedBox(height: AppSpacing.md),

                if (order.status == 'cancelled')
                  Card(
                    color: AppColors.error.withValues(alpha: 0.1),
                    child: Padding(
                      padding: const EdgeInsets.all(AppSpacing.lg),
                      child: Row(
                        children: [
                          const Icon(Icons.cancel, color: AppColors.error),
                          const SizedBox(width: AppSpacing.md),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Order Cancelled',
                                  style: AppTextStyles.bodyMedium.copyWith(
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.error,
                                  ),
                                ),
                                if (order.cancellationReason != null)
                                  Text(
                                    order.cancellationReason!,
                                    style: AppTextStyles.bodySmall,
                                  ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  )
                else
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(AppSpacing.md),
                      child: Column(
                        children: _statuses.asMap().entries.map((entry) {
                          final index = entry.key;
                          final status = entry.value;
                          final isCompleted = index <= currentStatusIndex;
                          final isCurrent = index == currentStatusIndex;

                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Column(
                                children: [
                                  Container(
                                    width: 32,
                                    height: 32,
                                    decoration: BoxDecoration(
                                      color: isCompleted
                                          ? AppColors.primary
                                          : AppColors.border,
                                      shape: BoxShape.circle,
                                    ),
                                    child: Icon(
                                      status.icon,
                                      size: 18,
                                      color: isCompleted
                                          ? Colors.white
                                          : AppColors.textSecondary,
                                    ),
                                  ),
                                  if (index < _statuses.length - 1)
                                    Container(
                                      width: 2,
                                      height: 40,
                                      color: index < currentStatusIndex
                                          ? AppColors.primary
                                          : AppColors.border,
                                    ),
                                ],
                              ),
                              const SizedBox(width: AppSpacing.md),
                              Expanded(
                                child: Padding(
                                  padding: const EdgeInsets.only(top: 4),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        status.label,
                                        style: AppTextStyles.bodyMedium.copyWith(
                                          fontWeight: isCurrent
                                              ? FontWeight.bold
                                              : FontWeight.normal,
                                          color: isCompleted
                                              ? AppColors.textPrimary
                                              : AppColors.textSecondary,
                                        ),
                                      ),
                                      if (isCurrent)
                                        Text(
                                          'Current Status',
                                          style: AppTextStyles.bodySmall.copyWith(
                                            color: AppColors.primary,
                                          ),
                                        ),
                                      SizedBox(height: index < _statuses.length - 1 ? 24 : 0),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          );
                        }).toList(),
                      ),
                    ),
                  ),

                const SizedBox(height: AppSpacing.lg),

                // Order Items
                Text('Order Items', style: AppTextStyles.h3),
                const SizedBox(height: AppSpacing.md),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(AppSpacing.md),
                    child: Column(
                      children: order.items.map((item) {
                        return Padding(
                          padding: const EdgeInsets.symmetric(vertical: 4),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Expanded(
                                child: Text(
                                  '${item.qty}x ${item.name}',
                                  style: AppTextStyles.bodyMedium,
                                ),
                              ),
                              Text(
                                '₹${(item.price * item.qty).toStringAsFixed(0)}',
                                style: AppTextStyles.bodyMedium,
                              ),
                            ],
                          ),
                        );
                      }).toList(),
                    ),
                  ),
                ),

                const SizedBox(height: AppSpacing.lg),

                // Payment Info
                Text('Payment Details', style: AppTextStyles.h3),
                const SizedBox(height: AppSpacing.md),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(AppSpacing.md),
                    child: Column(
                      children: [
                        _buildRow('Subtotal', '₹${order.breakdown.subtotal.toStringAsFixed(0)}'),
                        _buildRow('Delivery Fee', '₹${order.breakdown.deliveryFee.toStringAsFixed(0)}'),
                        _buildRow('GST', '₹${order.breakdown.gst.toStringAsFixed(0)}'),
                        if (order.breakdown.discount > 0)
                          _buildRow('Discount', '-₹${order.breakdown.discount.toStringAsFixed(0)}', isDiscount: true),
                        const Divider(),
                        _buildRow('Total', '₹${order.breakdown.total.toStringAsFixed(0)}', isTotal: true),
                        const Divider(),
                        _buildRow('Payment Method', order.payment.method.toUpperCase()),
                      ],
                    ),
                  ),
                ),

                // Delivery OTP
                if (order.deliveryOTP != null && order.status != 'delivered' && order.status != 'cancelled') ...[
                  const SizedBox(height: AppSpacing.lg),
                  Container(
                    padding: const EdgeInsets.all(AppSpacing.lg),
                    decoration: BoxDecoration(
                      color: AppColors.primaryLight,
                      borderRadius: BorderRadius.circular(AppBorderRadius.md),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Icons.pin, color: AppColors.primary),
                        const SizedBox(width: AppSpacing.md),
                        Column(
                          children: [
                            Text(
                              'Delivery OTP',
                              style: AppTextStyles.bodySmall.copyWith(
                                color: AppColors.textSecondary,
                              ),
                            ),
                            Text(
                              order.deliveryOTP!,
                              style: AppTextStyles.h1.copyWith(
                                color: AppColors.primary,
                                letterSpacing: 8,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],

                const SizedBox(height: AppSpacing.xl),
              ],
            ),
          );
        },
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'delivered':
        return AppColors.success;
      case 'cancelled':
        return AppColors.error;
      case 'pending':
        return Colors.orange;
      default:
        return AppColors.primary;
    }
  }

  Widget _buildRow(String label, String value, {bool isTotal = false, bool isDiscount = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: isTotal
                ? AppTextStyles.bodyMedium.copyWith(fontWeight: FontWeight.bold)
                : AppTextStyles.bodyMedium,
          ),
          Text(
            value,
            style: isTotal
                ? AppTextStyles.h3.copyWith(color: AppColors.primary)
                : isDiscount
                    ? AppTextStyles.bodyMedium.copyWith(color: AppColors.success)
                    : AppTextStyles.bodyMedium,
          ),
        ],
      ),
    );
  }
}

class _OrderStatus {
  final String key;
  final String label;
  final IconData icon;

  _OrderStatus(this.key, this.label, this.icon);
}
