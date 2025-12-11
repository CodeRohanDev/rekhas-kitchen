import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:rekhas_kitchen_restaurant/providers/staff_provider.dart';
import 'package:rekhas_kitchen_restaurant/services/order_service.dart';
import 'package:rekhas_kitchen_restaurant/models/order_model.dart';
import 'package:rekhas_kitchen_restaurant/utils/constants.dart';

class OrderDetailScreen extends StatefulWidget {
  final OrderModel order;

  const OrderDetailScreen({super.key, required this.order});

  @override
  State<OrderDetailScreen> createState() => _OrderDetailScreenState();
}

class _OrderDetailScreenState extends State<OrderDetailScreen> {
  final _orderService = OrderService();
  bool _isUpdating = false;

  Future<void> _updateStatus(String newStatus) async {
    setState(() => _isUpdating = true);
    
    try {
      final staffId = context.read<StaffProvider>().staff?.staffId;
      await _orderService.updateOrderStatus(
        orderId: widget.order.orderId,
        newStatus: newStatus,
        staffId: staffId,
      );
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Order status updated to ${_getStatusLabel(newStatus)}')),
        );
        Navigator.of(context).pop();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isUpdating = false);
    }
  }

  String _getStatusLabel(String status) {
    switch (status) {
      case 'confirmed': return 'Confirmed';
      case 'preparing': return 'Preparing';
      case 'ready': return 'Ready for Pickup';
      default: return status;
    }
  }

  String? _getNextStatus() {
    switch (widget.order.status) {
      case 'pending': return 'confirmed';
      case 'confirmed': return 'preparing';
      case 'preparing': return 'ready';
      default: return null;
    }
  }

  @override
  Widget build(BuildContext context) {
    final nextStatus = _getNextStatus();

    return Scaffold(
      appBar: AppBar(
        title: Text('#${widget.order.orderId.substring(0, 8).toUpperCase()}'),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.print),
            onPressed: () => _showKOT(context),
            tooltip: 'Print KOT',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Status Card
            Card(
              color: OrderStatusColors.getColor(widget.order.status).withValues(alpha: 0.1),
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Row(
                  children: [
                    Icon(
                      _getStatusIcon(widget.order.status),
                      color: OrderStatusColors.getColor(widget.order.status),
                      size: 32,
                    ),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            widget.order.statusDisplay,
                            style: AppTextStyles.h3.copyWith(
                              color: OrderStatusColors.getColor(widget.order.status),
                            ),
                          ),
                          Text(
                            'Placed ${DateFormat('MMM d, h:mm a').format(widget.order.createdAt)}',
                            style: AppTextStyles.bodySmall,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.lg),

            // Order Items (KOT Style)
            Text('Order Items', style: AppTextStyles.h3),
            const SizedBox(height: AppSpacing.sm),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Column(
                  children: widget.order.items.map((item) {
                    return Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            width: 32,
                            height: 32,
                            decoration: BoxDecoration(
                              color: AppColors.primary,
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Center(
                              child: Text(
                                '${item.qty}',
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.bold,
                                  fontSize: 16,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: AppSpacing.md),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.name,
                                  style: AppTextStyles.bodyLarge.copyWith(
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                if (item.customizations != null && item.customizations!.isNotEmpty)
                                  Text(
                                    item.customizations!.map((c) => c['name']).join(', '),
                                    style: AppTextStyles.bodySmall.copyWith(
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                              ],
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
            Text('Payment', style: AppTextStyles.h3),
            const SizedBox(height: AppSpacing.sm),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Column(
                  children: [
                    _buildRow('Subtotal', '₹${widget.order.breakdown.subtotal.toStringAsFixed(0)}'),
                    _buildRow('Delivery Fee', '₹${widget.order.breakdown.deliveryFee.toStringAsFixed(0)}'),
                    _buildRow('GST', '₹${widget.order.breakdown.gst.toStringAsFixed(0)}'),
                    if (widget.order.breakdown.discount > 0)
                      _buildRow('Discount', '-₹${widget.order.breakdown.discount.toStringAsFixed(0)}'),
                    const Divider(),
                    _buildRow('Total', '₹${widget.order.breakdown.total.toStringAsFixed(0)}', isTotal: true),
                    const Divider(),
                    _buildRow('Method', widget.order.payment.method.toUpperCase()),
                  ],
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.lg),

            // Delivery Address
            Text('Delivery Address', style: AppTextStyles.h3),
            const SizedBox(height: AppSpacing.sm),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Row(
                  children: [
                    const Icon(Icons.location_on, color: AppColors.primary),
                    const SizedBox(width: AppSpacing.sm),
                    Expanded(
                      child: Text(
                        widget.order.deliveryAddress.fullAddress,
                        style: AppTextStyles.bodyMedium,
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Delivery OTP
            if (widget.order.deliveryOTP != null) ...[
              const SizedBox(height: AppSpacing.lg),
              Text('Delivery OTP', style: AppTextStyles.h3),
              const SizedBox(height: AppSpacing.sm),
              Card(
                color: AppColors.primaryLight,
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  child: Center(
                    child: Text(
                      widget.order.deliveryOTP!,
                      style: AppTextStyles.h1.copyWith(
                        color: AppColors.primary,
                        letterSpacing: 8,
                      ),
                    ),
                  ),
                ),
              ),
            ],

            const SizedBox(height: AppSpacing.xxl),
          ],
        ),
      ),
      bottomNavigationBar: nextStatus != null
          ? Container(
              padding: const EdgeInsets.all(AppSpacing.lg),
              decoration: BoxDecoration(
                color: Colors.white,
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.1),
                    blurRadius: 10,
                    offset: const Offset(0, -5),
                  ),
                ],
              ),
              child: SafeArea(
                child: ElevatedButton(
                  onPressed: _isUpdating ? null : () => _updateStatus(nextStatus),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: OrderStatusColors.getColor(nextStatus),
                    foregroundColor: Colors.white,
                    minimumSize: const Size(double.infinity, 50),
                  ),
                  child: _isUpdating
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                          ),
                        )
                      : Text(
                          'Mark as ${_getStatusLabel(nextStatus)}',
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                        ),
                ),
              ),
            )
          : null,
    );
  }

  IconData _getStatusIcon(String status) {
    switch (status) {
      case 'pending': return Icons.access_time;
      case 'confirmed': return Icons.check_circle;
      case 'preparing': return Icons.restaurant;
      case 'ready': return Icons.inventory;
      case 'picked_up': return Icons.delivery_dining;
      case 'delivered': return Icons.done_all;
      case 'cancelled': return Icons.cancel;
      default: return Icons.help;
    }
  }

  Widget _buildRow(String label, String value, {bool isTotal = false}) {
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
                : AppTextStyles.bodyMedium,
          ),
        ],
      ),
    );
  }

  void _showKOT(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('Kitchen Order Ticket'),
            IconButton(
              icon: const Icon(Icons.close),
              onPressed: () => Navigator.pop(context),
            ),
          ],
        ),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Center(
                child: Text(
                  "REKHA'S KITCHEN",
                  style: AppTextStyles.h2,
                ),
              ),
              const Divider(thickness: 2),
              Text(
                'Order #${widget.order.orderId.substring(0, 8).toUpperCase()}',
                style: AppTextStyles.h3,
              ),
              Text(
                DateFormat('dd/MM/yyyy hh:mm a').format(widget.order.createdAt),
                style: AppTextStyles.bodySmall,
              ),
              const Divider(),
              ...widget.order.items.map((item) => Padding(
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SizedBox(
                      width: 30,
                      child: Text(
                        '${item.qty}x',
                        style: AppTextStyles.bodyLarge.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    Expanded(
                      child: Text(
                        item.name.toUpperCase(),
                        style: AppTextStyles.bodyLarge.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ],
                ),
              )),
              const Divider(thickness: 2),
              Text(
                'Total Items: ${widget.order.totalItemCount}',
                style: AppTextStyles.bodyMedium.copyWith(fontWeight: FontWeight.bold),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Close'),
          ),
          ElevatedButton.icon(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('KOT sent to printer')),
              );
            },
            icon: const Icon(Icons.print),
            label: const Text('Print'),
          ),
        ],
      ),
    );
  }
}
