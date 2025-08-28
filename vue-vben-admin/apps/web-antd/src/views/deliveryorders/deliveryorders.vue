[media pointer="file-service://file-7egkXganXYm9UqgBfeqwcK"]
<template>
  <div class="drone-delivery-orders">
    <!-- 统计卡片 -->
    <div class="drone-stats">
      <div class="drone-stat-card">
        <div class="drone-stat-label">
          <el-icon><Document /></el-icon>
          总订单数
        </div>
        <div class="drone-stat-value">{{ totalOrders }}</div>
        <div class="drone-stat-label">累计完成的配送订单数量</div>
      </div>

      <div class="drone-stat-card">
        <div class="drone-stat-label">
          <el-icon><CircleCheck /></el-icon>
          已完成订单
        </div>
        <div class="drone-stat-value">{{ completedOrders }}</div>
        <div class="drone-stat-label">已完成配送的订单数量</div>
      </div>

      <div class="drone-stat-card">
        <div class="drone-stat-label">
          <el-icon><Clock /></el-icon>
          今日订单
        </div>
        <div class="drone-stat-value">{{ todayOrders }}</div>
        <div class="drone-stat-label">今日完成的配送订单</div>
      </div>

      <div class="drone-stat-card">
        <div class="drone-stat-label">
          <el-icon><Picture /></el-icon>
          图片数量
        </div>
        <div class="drone-stat-value">{{ totalImages }}</div>
        <div class="drone-stat-label">已上传的配送图片总数</div>
      </div>
    </div>

    <!-- 筛选区域 -->
    <div class="drone-filter-section">
      <div class="drone-filter-row">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          @change="handleDateChange"
        />
        <el-input
          v-model="searchKeyword"
          placeholder="搜索订单号"
          style="width: 260px"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button
          class="drone-export-btn"
          @click="exportSelectedImages"
          :disabled="selectedOrders.length === 0 || isExporting"
        >
          <el-icon><Download /></el-icon>
          导出选中图片 ({{ selectedOrders.length }})
        </el-button>
      </div>
    </div>

    <!-- 订单表格 -->
    <div class="drone-table-container" style="position: relative">
      <div v-if="loading" class="loading-overlay">
        <el-icon class="loading-spinner"><Loading /></el-icon>
      </div>

      <div class="drone-table-header">
        <div class="drone-table-title">配送订单管理</div>
        <div class="drone-table-subtitle">
          查看和管理已完成配送订单的详细信息及送达凭证图片
        </div>
      </div>

      <el-table
        :data="paginatedOrders"
        style="width: 100%"
        @selection-change="handleSelectionChange"
        :default-sort="{ prop: 'deliveryTime', order: 'descending' }"
        v-loading="loading"
      >
        <el-table-column type="selection" width="60" />

        <el-table-column prop="orderId" label="订单编号" width="200" sortable>
          <template #default="{ row }">
            <span v-if="row" style="font-weight: 500; color: #409eff">{{
              row.orderId
            }}</span>
          </template>
        </el-table-column>

        <el-table-column
          prop="deliveryTime"
          label="送达时间"
          width="200"
          sortable
        >
          <template #default="{ row }">
            <div
              v-if="row"
              style="display: flex; align-items: center; gap: 8px"
            >
              <el-icon><Clock /></el-icon>
              <span>{{ formatTime(row.deliveryTime) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          prop="deliveryAddress"
          label="送达地点"
          min-width="240"
        >
          <template #default="{ row }">
            <div
              v-if="row"
              style="display: flex; align-items: center; gap: 8px"
            >
              <el-icon><Location /></el-icon>
              <span>{{ row.deliveryAddress }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="送达图片" width="140">
          <template #default="{ row }">
            <div v-if="row" style="position: relative">
              <img
                :src="row.deliveryImages?.[0]"
                class="drone-thumbnail"
                @click="viewImages(row)"
                alt="配送图片"
                v-if="row.deliveryImages && row.deliveryImages.length > 0"
              />
              <span
                v-if="row.deliveryImages?.length > 1"
                style="
                  position: absolute;
                  top: -8px;
                  right: -8px;
                  background: #f56c6c;
                  color: white;
                  border-radius: 50%;
                  width: 24px;
                  height: 24px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 12px;
                "
              >
                {{ row.deliveryImages.length }}
              </span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row"
              size="small"
              class="drone-view-details-btn"
              @click="viewOrderDetails(row)"
            >
              <el-icon><View /></el-icon>
              查看详情
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <div class="empty-state">
            <el-icon class="empty-icon"><Box /></el-icon>
            <div class="empty-text">未找到符合条件的配送订单</div>
            <el-button type="primary" @click="resetFilters"
              >重置筛选条件</el-button
            >
          </div>
        </template>
      </el-table>

      <div class="drone-pagination-container">
        <div class="drone-pagination-info">
          共 {{ filteredOrders.length }} 条记录，显示
          {{ (currentPage - 1) * pageSize + 1 }} -
          {{ Math.min(currentPage * pageSize, filteredOrders.length) }} 条
        </div>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredOrders.length"
          layout="sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :background="true"
          :hide-on-single-page="false"
        />
      </div>
    </div>

    <!-- 图片查看模态框 -->
    <el-dialog
      v-model="imageViewerVisible"
      title="配送图片查看"
      width="80%"
      :before-close="closeImageViewer"
      center
    >
      <div class="drone-image-viewer">
        <img
          :src="currentImages[currentImageIndex]"
          class="drone-modal-image"
          alt="配送图片"
        />
        <button
          v-if="currentImages.length > 1"
          class="drone-image-nav drone-prev"
          @click="prevImage"
        >
          <el-icon><ArrowLeft /></el-icon>
        </button>
        <button
          v-if="currentImages.length > 1"
          class="drone-image-nav drone-next"
          @click="nextImage"
        >
          <el-icon><ArrowRight /></el-icon>
        </button>
        <div v-if="currentImages.length > 1" class="drone-image-counter">
          {{ currentImageIndex + 1 }} / {{ currentImages.length }}
        </div>
      </div>

      <template #footer>
        <div style="display: flex; justify-content: center; gap: 20px">
          <el-button @click="downloadCurrentImage">下载当前图片</el-button>
          <el-button type="primary" @click="closeImageViewer">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 订单详情模态框 -->
    <el-dialog
      v-model="orderDetailVisible"
      title="订单详情"
      width="65%"
      :before-close="closeOrderDetail"
    >
      <div v-if="selectedOrder" class="drone-order-details">
        <!-- 用户信息 -->
        <div class="drone-detail-section drone-customer-section">
          <div class="drone-detail-section-title drone-customer-title">
            <el-icon><User /></el-icon>
            用户信息
          </div>
          <div class="drone-detail-grid">
            <div class="drone-detail-item">
              <div class="drone-detail-label">用户姓名</div>
              <div class="drone-detail-value">
                {{ selectedOrder.customerName }}
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">联系电话</div>
              <div class="drone-detail-value">
                {{ selectedOrder.customerPhone }}
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">用户备注</div>
              <div class="drone-detail-value">
                {{ selectedOrder.customerNote || '无' }}
              </div>
            </div>
          </div>
        </div>

        <!-- 飞手信息 -->
        <div class="drone-detail-section drone-pilot-section">
          <div class="drone-detail-section-title drone-pilot-title">
            <el-icon><Avatar /></el-icon>
            飞手信息
          </div>
          <div class="drone-detail-grid">
            <div class="drone-detail-item">
              <div class="drone-detail-label">飞手姓名</div>
              <div class="drone-detail-value">
                {{ selectedOrder.pilotName }}
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">联系方式</div>
              <div class="drone-detail-value">
                {{ selectedOrder.pilotPhone }}
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">飞行时长</div>
              <div class="drone-detail-value">
                {{ selectedOrder.flightHours || 0 }} 小时
              </div>
            </div>
          </div>
        </div>

        <!-- 无人机信息 -->
        <div class="drone-detail-section drone-drone-section">
          <div class="drone-detail-section-title drone-drone-title">
            <el-icon><Connection /></el-icon>
            无人机信息
          </div>
          <div class="drone-detail-grid">
            <div class="drone-detail-item">
              <div class="drone-detail-label">无人机编号</div>
              <div class="drone-detail-value">{{ selectedOrder.droneId }}</div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">电池状态</div>
              <div class="drone-detail-value">
                <span class="drone-battery-indicator">
                  <div class="drone-battery-icon">
                    <div class="drone-battery-level drone-battery-high"></div>
                  </div>
                  85%
                </span>
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">飞行距离</div>
              <div class="drone-detail-value">
                {{ selectedOrder.distance || 0 }} 公里
              </div>
            </div>
          </div>
        </div>

        <!-- 订单信息 -->
        <div class="drone-detail-section drone-order-section">
          <div class="drone-detail-section-title drone-order-title">
            <el-icon><Document /></el-icon>
            订单信息
          </div>
          <div class="drone-detail-grid">
            <div class="drone-detail-item">
              <div class="drone-detail-label">订单编号</div>
              <div class="drone-detail-value">{{ selectedOrder.orderId }}</div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">送达时间</div>
              <div class="drone-detail-value">
                {{ formatTime(selectedOrder.deliveryTime) }}
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">送达地址</div>
              <div class="drone-detail-value">
                {{ selectedOrder.deliveryAddress }}
              </div>
            </div>
            <div class="drone-detail-item">
              <div class="drone-detail-label">配送状态</div>
              <div class="drone-detail-value">
                <el-tag type="success" effect="dark">已完成</el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <el-button @click="closeOrderDetail">关闭</el-button>
          <el-button type="primary" @click="viewImages(selectedOrder)"
            >查看图片</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import dayjs from 'dayjs';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import {
  Document,
  CircleCheck,
  Clock,
  Picture,
  Search,
  Download,
  View,
  User,
  Avatar,
  Connection,
  Loading,
  Box,
  ArrowLeft,
  ArrowRight,
  Location,
} from '@element-plus/icons-vue';
import { ElMessage, ElLoading } from 'element-plus';

export default {
  name: 'DeliveryOrders',
  components: {
    Document,
    CircleCheck,
    Clock,
    Picture,
    Search,
    Download,
    View,
    User,
    Avatar,
    Connection,
    Loading,
    Box,
    ArrowLeft,
    ArrowRight,
    Location,
  },
  setup() {
    const orders = ref([]);
    const selectedOrders = ref([]);
    const dateRange = ref([]);
    const searchKeyword = ref('');
    const currentPage = ref(1);
    const pageSize = ref(20);
    const imageViewerVisible = ref(false);
    const orderDetailVisible = ref(false);
    const currentImages = ref([]);
    const currentImageIndex = ref(0);
    const selectedOrder = ref(null);
    const loading = ref(true);
    const isExporting = ref(false);

    // 生成模拟数据
    const generateMockData = () => {
      const mockOrders = [];
      const addresses = [
        '广州市白云区东平钟村',
        '广州市海珠区新港东路',
        '广州市天河区天河路',
        '广州市越秀区北京路4号',
        '广州市荔湾区西关大街',
        '广州市白云区钟落潭镇67号',
        '广州市花都区花山镇123号',
        '广州市黄埔区黄埔东路3号',
        '广州市增城区官湖村星图花园',
        '广州市番禺区新造镇',
        '广州市荔湾区中山八路',
        '广州市花都区广州第二师范学院',
        '广州市白云区白云大道北',
        '广州市南沙区麒麟新城',
        '广州市番禺区南村镇',
        '广州市荔湾区荔湾路',
      ];

      const customerNames = [
        '张三',
        '李四',
        '王五',
        '赵六',
        '钱七',
        '孙八',
        '周九',
        '吴十',
        '张伟',
        '刘凤',
        '陈夏',
        '王菲',
        '柳双',
        '孙俪',
        '白雪',
        '唐捐',
      ];
      const pilotNames = ['张飞手', '李飞手', '王飞手', '赵飞手', '钱飞手'];
      const customerNotes = [
        '请放在门口',
        '请电话联系',
        '请放快递柜',
        '请小心轻放',
        '请勿按门铃',
        '请直接放前台',
      ];

      for (let i = 1; i <= 100; i++) {
        const orderId = `DD${String(i).padStart(6, '0')}`;
        const deliveryTime = dayjs()
          .subtract(Math.floor(Math.random() * 30), 'day')
          .add(Math.floor(Math.random() * 24), 'hour')
          .add(Math.floor(Math.random() * 60), 'minute')
          .add(Math.floor(Math.random() * 60), 'second');

        const imageCount = Math.floor(Math.random() * 3) + 1;
        const images = [];
        for (let j = 0; j < imageCount; j++) {
          images.push('https://picsum.photos/600/400?random=' + (i * 10 + j));
        }

        mockOrders.push({
          orderId,
          deliveryTime: deliveryTime.toDate(),
          deliveryAddress:
            addresses[Math.floor(Math.random() * addresses.length)],
          deliveryImages: images,
          customerName:
            customerNames[Math.floor(Math.random() * customerNames.length)],
          customerPhone:
            '138' +
            String(Math.floor(Math.random() * 100000000)).padStart(8, '0'),
          customerNote:
            Math.random() > 0.7
              ? customerNotes[Math.floor(Math.random() * customerNotes.length)]
              : '',
          pilotName: pilotNames[Math.floor(Math.random() * pilotNames.length)],
          pilotPhone:
            '139' +
            String(Math.floor(Math.random() * 100000000)).padStart(8, '0'),
          flightHours: (Math.random() * 50 + 10).toFixed(1),
          droneId:
            'DRONE' + String(Math.floor(Math.random() * 1000)).padStart(3, '0'),
          distance: (Math.random() * 10 + 2).toFixed(1),
        });
      }

      return mockOrders;
    };

    // 模拟API调用
    const fetchOrders = () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(generateMockData());
        }, 1500);
      });
    };

    // 计算属性
    const filteredOrders = computed(() => {
      let filtered = orders.value;

      // 日期筛选
      if (dateRange.value?.length === 2) {
        const [startDate, endDate] = dateRange.value;
        filtered = filtered.filter((order) => {
          const orderDate = dayjs(order.deliveryTime).format('YYYY-MM-DD');
          return orderDate >= startDate && orderDate <= endDate;
        });
      }

      // 关键词搜索
      if (searchKeyword.value) {
        filtered = filtered.filter((order) =>
          order.orderId
            .toLowerCase()
            .includes(searchKeyword.value.toLowerCase()),
        );
      }

      return filtered;
    });

    const paginatedOrders = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value;
      const end = start + pageSize.value;
      return filteredOrders.value.slice(start, end);
    });

    const totalOrders = computed(() => orders.value.length);
    const completedOrders = computed(() => orders.value.length);
    const todayOrders = computed(() => {
      const today = dayjs().format('YYYY-MM-DD');
      return orders.value.filter(
        (order) => dayjs(order.deliveryTime).format('YYYY-MM-DD') === today,
      ).length;
    });

    const totalImages = computed(() => {
      return orders.value.reduce(
        (total, order) => total + order.deliveryImages.length,
        0,
      );
    });

    // 方法
    const formatTime = (time) => {
      return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
    };

    const handleDateChange = () => {
      currentPage.value = 1;
    };

    const handleSearch = () => {
      currentPage.value = 1;
    };

    const resetFilters = () => {
      dateRange.value = [];
      searchKeyword.value = '';
      currentPage.value = 1;
    };

    const handleSelectionChange = (selection) => {
      selectedOrders.value = selection;
    };

    const handleSizeChange = (size) => {
      pageSize.value = size;
      currentPage.value = 1;
    };

    const handleCurrentChange = (page) => {
      currentPage.value = page;
    };

    const viewImages = (order) => {
      currentImages.value = order.deliveryImages;
      currentImageIndex.value = 0;
      imageViewerVisible.value = true;
      orderDetailVisible.value = false;
    };

    const prevImage = () => {
      if (currentImageIndex.value > 0) {
        currentImageIndex.value--;
      }
    };

    const nextImage = () => {
      if (currentImageIndex.value < currentImages.value.length - 1) {
        currentImageIndex.value++;
      }
    };

    const closeImageViewer = () => {
      imageViewerVisible.value = false;
      currentImages.value = [];
      currentImageIndex.value = 0;
    };

    const downloadCurrentImage = () => {
      const imageUrl = currentImages.value[currentImageIndex.value];
      const fileName = `delivery-image-${dayjs().format('YYYYMMDD-HHmmss')}.jpg`;

      saveAs(imageUrl, fileName);
    };

    const viewOrderDetails = (order) => {
      selectedOrder.value = order;
      orderDetailVisible.value = true;
    };

    const closeOrderDetail = () => {
      orderDetailVisible.value = false;
      selectedOrder.value = null;
    };

    const exportSelectedImages = async () => {
      if (selectedOrders.value.length === 0) {
        ElMessage.warning('请先选择要导出的订单');
        return;
      }

      try {
        isExporting.value = true;
        const loadingInstance = ElLoading.service({
          lock: true,
          text: '正在打包图片，请稍候...',
          background: 'rgba(0, 0, 0, 0.7)',
        });

        const zip = new JSZip();

        for (let i = 0; i < selectedOrders.value.length; i++) {
          const order = selectedOrders.value[i];
          const orderFolder = zip.folder(order.orderId);

          for (let j = 0; j < order.deliveryImages.length; j++) {
            const imageUrl = order.deliveryImages[j];
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            orderFolder.file(`delivery_image_${j + 1}.jpg`, blob);
          }
        }

        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(
          content,
          `drone-delivery-images-${dayjs().format('YYYY-MM-DD-HH-mm-ss')}.zip`,
        );

        ElMessage.success(
          `成功导出 ${selectedOrders.value.length} 个订单的图片`,
        );
      } catch (error) {
        console.error('导出失败:', error);
        ElMessage.error('导出失败: ' + error.message);
      } finally {
        isExporting.value = false;
        loadingInstance.close();
      }
    };

    // 初始化加载数据
    onMounted(async () => {
      try {
        loading.value = true;
        orders.value = await fetchOrders();
      } catch (error) {
        ElMessage.error('加载订单数据失败: ' + error.message);
      } finally {
        loading.value = false;
      }
    });

    return {
      orders,
      selectedOrders,
      dateRange,
      searchKeyword,
      currentPage,
      pageSize,
      imageViewerVisible,
      orderDetailVisible,
      currentImages,
      currentImageIndex,
      selectedOrder,
      loading,
      isExporting,
      filteredOrders,
      paginatedOrders,
      totalOrders,
      completedOrders,
      todayOrders,
      totalImages,
      formatTime,
      handleDateChange,
      handleSearch,
      resetFilters,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      viewImages,
      prevImage,
      nextImage,
      downloadCurrentImage,
      closeImageViewer,
      viewOrderDetails,
      closeOrderDetail,
      exportSelectedImages,
    };
  },
};
</script>

<style scoped>
.drone-delivery-orders {
  padding: 0;
}

.drone-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.drone-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  display: flex;
  align-items: center;
  gap: 12px;
}

.drone-title-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.drone-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.drone-stat-card {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  border-top: 4px solid var(--el-color-primary);
}

.drone-stat-card:nth-child(2) {
  border-top-color: var(--el-color-success);
}

.drone-stat-card:nth-child(3) {
  border-top-color: var(--el-color-warning);
}

.drone-stat-card:nth-child(4) {
  border-top-color: var(--el-color-danger);
}

.drone-stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--el-text-color-primary);
  margin: 8px 0;
}

.drone-stat-label {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
}

.drone-filter-section {
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
}

.drone-filter-row {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.drone-export-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  border: none;
  color: white;
  border-radius: 8px;
  padding: 10px 20px;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
  display: flex;
  align-items: center;
  gap: 8px;
}

.drone-export-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #ff5252 0%, #e74c3c 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(255, 107, 107, 0.4);
}

.drone-export-btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

.drone-export-btn:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.drone-table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  position: relative;
}

.drone-table-header {
  padding: 24px;
  border-bottom: 1px solid var(--el-border-color);
}

.drone-table-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 8px;
}

.drone-table-subtitle {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.drone-thumbnail {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.drone-thumbnail:hover {
  border-color: var(--el-color-primary);
  transform: scale(1.05);
}

.drone-view-details-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  border-radius: 8px;
  padding: 8px 16px;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  display: flex;
  align-items: center;
  gap: 6px;
}

.drone-view-details-btn:hover {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
}

.drone-view-details-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.drone-pagination-container {
  background: #fafafa;
  border-top: 1px solid var(--el-border-color);
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.drone-pagination-info {
  color: var(--el-text-color-regular);
  font-size: 14px;
  font-weight: 500;
}

.drone-modal-image {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 12px;
  object-fit: contain;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.drone-image-viewer {
  position: relative;
  text-align: center;
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.drone-image-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.3s;
  z-index: 10;
}

.drone-image-nav:hover {
  background: rgba(0, 0, 0, 0.8);
  transform: translateY(-50%) scale(1.1);
}

.drone-image-nav.drone-prev {
  left: 30px;
}

.drone-image-nav.drone-next {
  right: 30px;
}

.drone-image-counter {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 16px;
  font-weight: 500;
}

.drone-detail-section {
  margin-bottom: 24px;
}

.drone-detail-section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--el-border-color);
  display: flex;
  align-items: center;
  gap: 10px;
}

.drone-detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.drone-detail-item {
  display: flex;
  flex-direction: column;
  padding: 16px;
  background: rgba(245, 247, 250, 0.5);
  border-radius: 8px;
}

.drone-detail-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 6px;
}

.drone-detail-value {
  font-size: 16px;
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.drone-battery-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.drone-battery-icon {
  width: 24px;
  height: 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 3px;
  position: relative;
}

.drone-battery-icon::after {
  content: '';
  position: absolute;
  right: -3px;
  top: 3px;
  width: 3px;
  height: 6px;
  background: var(--el-border-color);
  border-radius: 0 2px 2px 0;
}

.drone-battery-level {
  height: 100%;
  border-radius: 2px;
}

.drone-battery-high {
  background: var(--el-color-success);
  width: 85%;
}

.drone-customer-section {
  border-left: 4px solid var(--el-color-primary);
  padding-left: 20px;
  margin-bottom: 24px;
  background: linear-gradient(
    135deg,
    rgba(64, 158, 255, 0.05) 0%,
    rgba(64, 158, 255, 0.02) 100%
  );
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.drone-customer-title {
  color: var(--el-color-primary);
  border-bottom-color: var(--el-color-primary);
}

.drone-pilot-section {
  border-left: 4px solid var(--el-color-success);
  padding-left: 20px;
  margin-bottom: 24px;
  background: linear-gradient(
    135deg,
    rgba(103, 194, 58, 0.05) 0%,
    rgba(103, 194, 58, 0.02) 100%
  );
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.drone-pilot-title {
  color: var(--el-color-success);
  border-bottom-color: var(--el-color-success);
}

.drone-drone-section {
  border-left: 4px solid var(--el-color-warning);
  padding-left: 20px;
  margin-bottom: 24px;
  background: linear-gradient(
    135deg,
    rgba(230, 162, 60, 0.05) 0%,
    rgba(230, 162, 60, 0.02) 100%
  );
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.drone-drone-title {
  color: var(--el-color-warning);
  border-bottom-color: var(--el-color-warning);
}

.drone-order-section {
  border-left: 4px solid var(--el-color-danger);
  padding-left: 20px;
  margin-bottom: 24px;
  background: linear-gradient(
    135deg,
    rgba(245, 108, 108, 0.05) 0%,
    rgba(245, 108, 108, 0.02) 100%
  );
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.drone-order-title {
  color: var(--el-color-danger);
  border-bottom-color: var(--el-color-danger);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.empty-icon {
  font-size: 80px;
  color: var(--el-border-color);
  margin-bottom: 20px;
}

.empty-text {
  font-size: 16px;
  color: var(--el-text-color-secondary);
  margin-bottom: 30px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 12px;
}

.loading-spinner {
  font-size: 48px;
  color: var(--el-color-primary);
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
