import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:rekhas_kitchen_customer/providers/cart_provider.dart';
import 'package:rekhas_kitchen_customer/services/address_service.dart';
import 'package:rekhas_kitchen_customer/services/order_service.dart';
import 'package:rekhas_kitchen_customer/models/user_model.dart';
import 'package:rekhas_kitchen_customer/models/order_model.dart';
import 'package:rekhas_kitchen_customer/utils/constants.dart';
import 'package:rekhas_kitchen_customer/screens/checkout/add_address_screen.dart';
import 'package:rekhas_kitchen_customer/screens/order/order_confirmation_screen.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});

  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  final _addressService = AddressService();
  final _orderService = OrderService();

  List<AddressModel> _addresses = [];
  AddressModel? _selectedAddress;
  String _paymentMethod = 'cod';
  bool _isLoading = true;
  bool _isPlacingOrder = false;

  // Pricing
  final double _deliveryFee = 30.0;
  final double _discount = 0.0;

  @override
  void initState() {
    super.initState();
    _loadAddresses();
  }

  Future<void> _loadAddresses() async {
    setState(() => _isLoading = true);
    try {
      final addresses = await _addressService.getAddresses();
      final defaultId = await _addressService.getDefaultAddressId();

      setState(() {
        _addresses = addresses;
        if (addresses.isNotEmpty) {
          _selectedAddress = addresses.firstWhere(
            (a) => a.addressId == defaultId,
            orElse: () => addresses.first,
          );
        }
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading addresses: $e')),
        );
      }
    }
  }

  Future<void> _placeOrder() async {
    final cartProvider = context.read<CartProvider>();
    
    if (cartProvider.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Your cart is empty')),
      );
      return;
    }

    if (_selectedAddress == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a delivery address')),
      );
      return;
    }

    setState(() => _isPlacingOrder = true);

    try {
      final orderId = await _orderService.createOrder(
        cart: cartProvider.cart!,
        deliveryAddress: DeliveryAddress(
          lat: _selectedAddress!.lat,
          lng: _selectedAddress!.lng,
          fullAddress: _selectedAddress!.fullAddress,
        ),
        paymentMethod: _paymentMethod,
        deliveryFee: _deliveryFee,
        discount: _discount,
      );

      // Clear cart after successful order
      cartProvider.clearCart();

      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (_) => OrderConfirmationScreen(orderId: orderId),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error placing order: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isPlacingOrder = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Checkout'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Consumer<CartProvider>(
              builder: (context, cartProvider, _) {
                if (cartProvider.isEmpty) {
                  return const Center(
                    child: Text('Your cart is empty'),
                  );
                }

                final subtotal = cartProvider.subtotal;
                final gst = subtotal * 0.05;
                final total = subtotal + _deliveryFee + gst - _discount;

                return SingleChildScrollView(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Delivery Address Section
                      Text('Delivery Address', style: AppTextStyles.h3),
                      const SizedBox(height: AppSpacing.md),
                      
                      if (_addresses.isEmpty)
                        Card(
                          child: ListTile(
                            leading: const Icon(Icons.add_location),
                            title: const Text('Add Delivery Address'),
                            trailing: const Icon(Icons.chevron_right),
                            onTap: () async {
                              final result = await Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (_) => const AddAddressScreen(),
                                ),
                              );
                              if (result == true) _loadAddresses();
                            },
                          ),
                        )
                      else
                        Column(
                          children: [
                            ..._addresses.map((address) => Card(
                              child: RadioListTile<String>(
                                value: address.addressId,
                                groupValue: _selectedAddress?.addressId,
                                onChanged: (value) {
                                  setState(() {
                                    _selectedAddress = address;
                                  });
                                },
                                title: Text(
                                  address.label,
                                  style: AppTextStyles.bodyMedium.copyWith(
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                subtitle: Text(
                                  address.fullAddress,
                                  style: AppTextStyles.bodySmall,
                                ),
                              ),
                            )),
                            TextButton.icon(
                              onPressed: () async {
                                final result = await Navigator.of(context).push(
                                  MaterialPageRoute(
                                    builder: (_) => const AddAddressScreen(),
                                  ),
                                );
                                if (result == true) _loadAddresses();
                              },
                              icon: const Icon(Icons.add),
                              label: const Text('Add New Address'),
                            ),
                          ],
                        ),

                      const SizedBox(height: AppSpacing.lg),
                      const Divider(),
                      const SizedBox(height: AppSpacing.lg),

                      // Payment Method Section
                      Text('Payment Method', style: AppTextStyles.h3),
                      const SizedBox(height: AppSpacing.md),
                      
                      Card(
                        child: Column(
                          children: [
                            RadioListTile<String>(
                              value: 'cod',
                              groupValue: _paymentMethod,
                              onChanged: (value) {
                                setState(() => _paymentMethod = value!);
                              },
                              title: const Text('Cash on Delivery'),
                              subtitle: const Text('Pay when your order arrives'),
                              secondary: const Icon(Icons.money),
                            ),
                            RadioListTile<String>(
                              value: 'wallet',
                              groupValue: _paymentMethod,
                              onChanged: (value) {
                                setState(() => _paymentMethod = value!);
                              },
                              title: const Text('Wallet'),
                              subtitle: const Text('Pay using wallet balance'),
                              secondary: const Icon(Icons.account_balance_wallet),
                            ),
                          ],
                        ),
                      ),

                      const SizedBox(height: AppSpacing.lg),
                      const Divider(),
                      const SizedBox(height: AppSpacing.lg),

                      // Order Summary Section
                      Text('Order Summary', style: AppTextStyles.h3),
                      const SizedBox(height: AppSpacing.md),
                      
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(AppSpacing.md),
                          child: Column(
                            children: [
                              _buildPriceRow('Subtotal', subtotal),
                              _buildPriceRow('Delivery Fee', _deliveryFee),
                              _buildPriceRow('GST (5%)', gst),
                              if (_discount > 0)
                                _buildPriceRow('Discount', -_discount, isDiscount: true),
                              const Divider(),
                              _buildPriceRow('Total', total, isTotal: true),
                            ],
                          ),
                        ),
                      ),

                      const SizedBox(height: AppSpacing.xl),
                    ],
                  ),
                );
              },
            ),
      bottomNavigationBar: Consumer<CartProvider>(
        builder: (context, cartProvider, _) {
          if (cartProvider.isEmpty) return const SizedBox.shrink();

          final subtotal = cartProvider.subtotal;
          final gst = subtotal * 0.05;
          final total = subtotal + _deliveryFee + gst - _discount;

          return Container(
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
                onPressed: _isPlacingOrder ? null : _placeOrder,
                style: ElevatedButton.styleFrom(
                  minimumSize: const Size(double.infinity, 50),
                ),
                child: _isPlacingOrder
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                        ),
                      )
                    : Text('Place Order • ₹${total.toStringAsFixed(0)}'),
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildPriceRow(String label, double amount, {bool isTotal = false, bool isDiscount = false}) {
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
            '${isDiscount ? '-' : ''}₹${amount.abs().toStringAsFixed(0)}',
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
