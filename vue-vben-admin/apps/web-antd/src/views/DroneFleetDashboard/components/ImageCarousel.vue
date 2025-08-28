<template>
  <div class="relative w-full h-56 bg-muted/20 rounded-lg overflow-hidden">
    <!-- 轮播图片 -->
    <div class="relative w-full h-full">
      <img
        v-for="(image, index) in images"
        :key="index"
        :src="image.url"
        :alt="image.alt"
        class="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        :class="index === currentIndex ? 'opacity-100' : 'opacity-0'"
        @error="handleImageError"
      />
      
      <!-- 加载失败占位图 -->
      <div
        v-if="!images[currentIndex]?.url"
        class="absolute inset-0 flex items-center justify-center bg-muted/30"
      >
        <div class="text-center">
          <ImageIcon class="mx-auto h-12 w-12 text-muted-foreground" />
          <p class="mt-2 text-sm text-muted-foreground">暂无图片</p>
        </div>
      </div>
    </div>

    <!-- 控制按钮 -->
    <Button
      @click="previous"
      variant="outline"
      size="sm"
      class="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white dark:bg-black/80 dark:hover:bg-black"
    >
      <ChevronLeft class="h-4 w-4" />
    </Button>
    
    <Button
      @click="next"
      variant="outline"
      size="sm"
      class="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white dark:bg-black/80 dark:hover:bg-black"
    >
      <ChevronRight class="h-4 w-4" />
    </Button>

    <!-- 自动播放控制 -->
    <Button
      @click="toggleAutoPlay"
      variant="outline"
      size="sm"
      class="absolute top-2 right-2 bg-white/80 hover:bg-white dark:bg-black/80 dark:hover:bg-black"
    >
      <Play v-if="!isAutoPlaying" class="h-4 w-4" />
      <Pause v-else class="h-4 w-4" />
    </Button>

    <!-- 指示器 -->
    <div class="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
      <button
        v-for="(_, index) in images"
        :key="index"
        @click="goTo(index)"
        class="w-2 h-2 rounded-full transition-colors"
        :class="index === currentIndex ? 'bg-white' : 'bg-white/50'"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { ChevronLeft, ChevronRight, Play, Pause, ImageIcon } from 'lucide-vue-next';
import Button from './ui/Button.vue';

interface CarouselImage {
  url: string;
  alt: string;
}

interface Props {
  images: CarouselImage[];
  currentIndex?: number;
}

interface Emits {
  (e: 'update:currentIndex', index: number): void;
}

const props = withDefaults(defineProps<Props>(), {
  currentIndex: 0
});

const emit = defineEmits<Emits>();

// 响应式状态
const currentIndex = ref(props.currentIndex);
const isAutoPlaying = ref(true);
const autoPlayInterval = ref<number | null>(null);

// 监听props变化
watch(() => props.currentIndex, (newIndex) => {
  currentIndex.value = newIndex;
});

// 监听currentIndex变化，触发事件
watch(currentIndex, (newIndex) => {
  emit('update:currentIndex', newIndex);
});

// 方法
const next = () => {
  currentIndex.value = (currentIndex.value + 1) % props.images.length;
};

const previous = () => {
  currentIndex.value = currentIndex.value === 0 
    ? props.images.length - 1 
    : currentIndex.value - 1;
};

const goTo = (index: number) => {
  currentIndex.value = index;
};

const toggleAutoPlay = () => {
  isAutoPlaying.value = !isAutoPlaying.value;
  if (isAutoPlaying.value) {
    startAutoPlay();
  } else {
    stopAutoPlay();
  }
};

const startAutoPlay = () => {
  if (autoPlayInterval.value) return;
  autoPlayInterval.value = window.setInterval(() => {
    next();
  }, 3000);
};

const stopAutoPlay = () => {
  if (autoPlayInterval.value) {
    clearInterval(autoPlayInterval.value);
    autoPlayInterval.value = null;
  }
};

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.style.display = 'none';
};

// 生命周期
onMounted(() => {
  if (isAutoPlaying.value) {
    startAutoPlay();
  }
});

onUnmounted(() => {
  stopAutoPlay();
});
</script>

<style scoped>
/* 可以添加自定义样式 */
</style>
