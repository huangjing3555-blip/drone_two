<script setup lang="ts">
import { computed } from 'vue';
import { usePreferences } from '@vben/preferences';

defineOptions({
  name: 'AuthenticationFormView',
});

const { authPanelRight } = usePreferences();

const isRightPanel = computed(() => authPanelRight.value);
</script>

<template>
  <div
    class="dark:bg-background-deep bg-background relative px-6 py-10 lg:flex-initial lg:px-8"
    :class="{
      'flex-col-center': !isRightPanel,
      'flex flex-col justify-center': isRightPanel
    }"
  >
    <slot></slot>
    <!-- Router View with Transition and KeepAlive -->
    <RouterView v-slot="{ Component, route }">
      <Transition appear mode="out-in" name="slide-right">
        <KeepAlive :include="['Login']">
          <component
            :is="Component"
            :key="route.fullPath"
            class="enter-x mt-6 w-full sm:mx-auto md:max-w-md"
          />
        </KeepAlive>
      </Transition>
    </RouterView>

    <!-- Footer Copyright -->

    <div
      class="text-muted-foreground absolute bottom-3 flex text-center text-xs"
    >
      <slot name="copyright"> </slot>
    </div>
  </div>
</template>
