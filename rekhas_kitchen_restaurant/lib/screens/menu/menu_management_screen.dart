import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:rekhas_kitchen_restaurant/providers/staff_provider.dart';
import 'package:rekhas_kitchen_restaurant/services/menu_service.dart';
import 'package:rekhas_kitchen_restaurant/models/menu_model.dart';
import 'package:rekhas_kitchen_restaurant/utils/constants.dart';

class MenuManagementScreen extends StatefulWidget {
  const MenuManagementScreen({super.key});

  @override
  State<MenuManagementScreen> createState() => _MenuManagementScreenState();
}

class _MenuManagementScreenState extends State<MenuManagementScreen> {
  final _menuService = MenuService();
  List<MenuCategory> _categories = [];
  List<MenuItem> _items = [];
  Map<String, dynamic> _stats = {};
  bool _isLoading = true;
  String? _selectedCategoryId;

  @override
  void initState() {
    super.initState();
    _loadMenu();
  }

  Future<void> _loadMenu() async {
    setState(() => _isLoading = true);
    
    try {
      final outletId = context.read<StaffProvider>().outletId;
      final categories = await _menuService.getCategories(outletId);
      final items = await _menuService.getMenuItems(outletId);
      final stats = await _menuService.getItemStats(outletId);
      
      setState(() {
        _categories = categories;
        _items = items;
        _stats = stats;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    }
  }

  List<MenuItem> get _filteredItems {
    if (_selectedCategoryId == null) return _items;
    return _items.where((i) => i.categoryId == _selectedCategoryId).toList();
  }

  Future<void> _toggleAvailability(MenuItem item) async {
    try {
      await _menuService.updateItemAvailability(item.itemId, !item.isAvailable);
      await _loadMenu();
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              '${item.name} marked as ${!item.isAvailable ? 'available' : 'unavailable'}',
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Menu Management'),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadMenu,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                // Stats Summary
                Container(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  color: AppColors.primaryLight,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildStatItem('Total', '${_stats['totalItems'] ?? 0}'),
                      _buildStatItem('Available', '${_stats['availableItems'] ?? 0}', color: AppColors.success),
                      _buildStatItem('Unavailable', '${_stats['unavailableItems'] ?? 0}', color: AppColors.error),
                      _buildStatItem('Veg', '${_stats['vegItems'] ?? 0}', color: Colors.green),
                    ],
                  ),
                ),

                // Category Filter
                Container(
                  height: 50,
                  padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    children: [
                      Padding(
                        padding: const EdgeInsets.only(right: AppSpacing.sm),
                        child: FilterChip(
                          label: const Text('All'),
                          selected: _selectedCategoryId == null,
                          onSelected: (_) => setState(() => _selectedCategoryId = null),
                        ),
                      ),
                      ..._categories.map((cat) => Padding(
                        padding: const EdgeInsets.only(right: AppSpacing.sm),
                        child: FilterChip(
                          label: Text(cat.name),
                          selected: _selectedCategoryId == cat.categoryId,
                          onSelected: (_) => setState(() => _selectedCategoryId = cat.categoryId),
                        ),
                      )),
                    ],
                  ),
                ),

                // Menu Items
                Expanded(
                  child: RefreshIndicator(
                    onRefresh: _loadMenu,
                    child: ListView.builder(
                      padding: const EdgeInsets.all(AppSpacing.md),
                      itemCount: _filteredItems.length,
                      itemBuilder: (context, index) {
                        final item = _filteredItems[index];
                        return _MenuItemCard(
                          item: item,
                          onToggleAvailability: () => _toggleAvailability(item),
                        );
                      },
                    ),
                  ),
                ),
              ],
            ),
    );
  }

  Widget _buildStatItem(String label, String value, {Color? color}) {
    return Column(
      children: [
        Text(
          value,
          style: AppTextStyles.h3.copyWith(color: color ?? AppColors.textPrimary),
        ),
        Text(label, style: AppTextStyles.bodySmall),
      ],
    );
  }
}

class _MenuItemCard extends StatelessWidget {
  final MenuItem item;
  final VoidCallback onToggleAvailability;

  const _MenuItemCard({
    required this.item,
    required this.onToggleAvailability,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Row(
          children: [
            // Veg/Non-veg indicator
            Container(
              padding: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                border: Border.all(
                  color: item.veg ? Colors.green : Colors.red,
                ),
                borderRadius: BorderRadius.circular(4),
              ),
              child: Icon(
                Icons.circle,
                size: 10,
                color: item.veg ? Colors.green : Colors.red,
              ),
            ),
            const SizedBox(width: AppSpacing.md),

            // Item Info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.name,
                    style: AppTextStyles.bodyMedium.copyWith(
                      fontWeight: FontWeight.w600,
                      color: item.isAvailable ? AppColors.textPrimary : AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '₹${item.price.toStringAsFixed(0)} • ${item.stats.orderedCount} orders',
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),

            // Availability Toggle
            Switch(
              value: item.isAvailable,
              onChanged: (_) => onToggleAvailability(),
              activeColor: AppColors.success,
            ),
          ],
        ),
      ),
    );
  }
}
