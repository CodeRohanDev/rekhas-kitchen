import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:rekhas_kitchen_delivery_boy/providers/delivery_provider.dart';
import 'package:rekhas_kitchen_delivery_boy/services/order_service.dart';
import 'package:rekhas_kitchen_delivery_boy/models/order_model.dart';
import 'package:rekhas_kitchen_delivery_boy/utils/constants.dart';

class ActiveOrderScreen extends StatefulWidget {
  final OrderModel order;

  const ActiveOrderScreen({super.key, required this.order});

  @override
  State<ActiveOrderScreen> createState() => _ActiveOrderScreenState();
}

class _ActiveOrderScreenState extends State<ActiveOrderScreen> {
  final _orderService = OrderService();
  final _otpController = TextEditingController();
  bool _isUpdating = false;

  @override
  void initState() {
    super.initState();
    // Start location tracking when order is picked up
    if (widget.order.status == 'picked_up') {
      context.read<DeliveryProvider>().startTracking(widget.order.orderId);
    }
  }

  @override
  void dispose() {
    _otpController.dispose();
    super.dispose();
  }

  Future<void> _markAsPickedUp() async {
    setState(() => _isUpdating = true);
    
    try {
      await _orderService.markAsPickedUp(widget.order.orderId);
      
      // Start location tracking
      if (mounted) {
        context.read<DeliveryProvider>().startTracking(widget.order.orderId);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Order picked up! Navigate to customer.')),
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

  Future<void> _markAsDelivered() async {
    // Verify OTP
    if (_otpController.text != widget.order.deliveryOTP) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Invalid OTP. Please try again.')),
      );
      return;
    }

    setState(() => _isUpdating = true);
    
    try {
      final deliveryId = context.read<DeliveryProvider>().deliveryId;
      await _orderService.markAsDelivered(widget.order.orderId, deliveryId);
      
      // Stop location tracking
      if (mounted) {
        context.read<DeliveryProvider>().stopTracking(widget.order.orderId);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Order delivered successfully!')),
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

  Future<void> _openNavigation(double lat, double lng) async {
    final url = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&destination=$lat,$lng&travelmode=driving',
    );
    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    }
  }

  void _showOTPDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Enter Delivery OTP'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Ask customer for the 4-digit OTP to confirm delivery.'),
            const SizedBox(height: AppSpacing.md),
            TextField(
              controller: _otpController,
              keyboardType: TextInputType.number,
              maxLength: 4,
              textAlign: TextAlign.center,
              style: AppTextStyles.h2,
              decoration: const InputDecoration(
                hintText: '----',
                counterText: '',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _markAsDelivered();
            },
            child: const Text('Confirm'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isPickedUp = widget.order.status == 'picked_up';

    return Scaffold(
      appBar: AppBar(
        title: Text('#${widget.order.orderId.substring(0, 8).toUpperCase()}'),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Status Card
            Card(
              color: isPickedUp ? AppColors.primary : Colors.purple,
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Row(
                  children: [
                    Icon(
                      isPickedUp ? Icons.delivery_dining : Icons.inventory,
                      color: Colors.white,
                      size: 40,
                    ),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            widget.order.statusDisplay,
                            style: AppTextStyles.h3.copyWith(color: Colors.white),
                          ),
                          Text(
                            isPickedUp 
                                ? 'Navigate to customer location' 
                                : 'Pick up order from restaurant',
                            style: AppTextStyles.bodySmall.copyWith(
                              color: Colors.white70,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.lg),

            // Restaurant Info (if not picked up)
            if (!isPickedUp) ...[
              Text('Pickup Location', style: AppTextStyles.h3),
              const SizedBox(height: AppSpacing.sm),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(Icons.restaurant, color: AppColors.primary),
                          const SizedBox(width: AppSpacing.sm),
                          Expanded(
                            child: Text(
                              widget.order.outletName,
                              style: AppTextStyles.bodyLarge.copyWith(
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      if (widget.order.outletAddress != null) ...[
                        const SizedBox(height: AppSpacing.sm),
                        Text(
                          widget.order.outletAddress!.address,
                          style: AppTextStyles.bodyMedium,
                        ),
                        const SizedBox(height: AppSpacing.md),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton.icon(
                            onPressed: () => _openNavigation(
                              widget.order.outletAddress!.lat,
                              widget.order.outletAddress!.lng,
                            ),
                            icon: const Icon(Icons.navigation),
                            label: const Text('Navigate to Restaurant'),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              const SizedBox(height: AppSpacing.lg),
            ],

            // Delivery Address
            Text('Delivery Location', style: AppTextStyles.h3),
            const SizedBox(height: AppSpacing.sm),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.location_on, color: AppColors.error),
                        const SizedBox(width: AppSpacing.sm),
                        Expanded(
                          child: Text(
                            widget.order.deliveryAddress.fullAddress,
                            style: AppTextStyles.bodyMedium,
                          ),
                        ),
                      ],
                    ),
                    if (isPickedUp) ...[
                      const SizedBox(height: AppSpacing.md),
                      SizedBox(
                        width: double.infinity,
                        child: OutlinedButton.icon(
                          onPressed: () => _openNavigation(
                            widget.order.deliveryAddress.lat,
                            widget.order.deliveryAddress.lng,
                          ),
                          icon: const Icon(Icons.navigation),
                          label: const Text('Navigate to Customer'),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.lg),

            // Order Items
            Text('Order Items', style: AppTextStyles.h3),
            const SizedBox(height: AppSpacing.sm),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Column(
                  children: widget.order.items.map((item) {
                    return Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Row(
                        children: [
                          Container(
                            width: 24,
                            height: 24,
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
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: AppSpacing.sm),
                          Expanded(child: Text(item.name)),
                        ],
                      ),
                    );
                  }).toList(),
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.lg),

            // Payment Info
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Payment', style: AppTextStyles.bodySmall),
                        Text(
                          widget.order.payment.method.toUpperCase(),
                          style: AppTextStyles.h3,
                        ),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text('Amount', style: AppTextStyles.bodySmall),
                        Text(
                          '₹${widget.order.breakdown.total.toStringAsFixed(0)}',
                          style: AppTextStyles.h3.copyWith(color: AppColors.success),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.xxl),
          ],
        ),
      ),
      bottomNavigationBar: Container(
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
            onPressed: _isUpdating 
                ? null 
                : (isPickedUp ? _showOTPDialog : _markAsPickedUp),
            style: ElevatedButton.styleFrom(
              backgroundColor: isPickedUp ? AppColors.success : Colors.purple,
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
                    isPickedUp ? 'Mark as Delivered' : 'Mark as Picked Up',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
          ),
        ),
      ),
    );
  }
}
