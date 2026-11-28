<template>
  <view class="cp-tabbar">
    <view
      v-for="tab in tabs"
      :key="tab.key"
      class="cp-tabbar__item"
      :class="{ 'is-active': value === tab.key }"
      @click="switchTab(tab)"
    >
      <view class="cp-tabbar__icon">
        <u-icon
          :name="value === tab.key ? tab.activeIcon : tab.icon"
          :size="42"
          :color="value === tab.key ? '#E8B44F' : '#787C87'"
        ></u-icon>
      </view>
      <text class="cp-tabbar__label">{{ tab.label }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: "cp-tabbar",
  props: {
    value: {
      type: String,
      default: "home",
    },
  },
  data() {
    return {
      tabs: [
        {
          key: "home",
          label: "首页",
          icon: "home",
          activeIcon: "home-fill",
          path: "/pages/home/home",
        },
        {
          key: "star",
          label: "收藏",
          icon: "star",
          activeIcon: "star-fill",
          path: "/pages/star/star",
        },
        {
          key: "me",
          label: "我的",
          icon: "account",
          activeIcon: "account-fill",
          path: "/pages/me/me",
        },
      ],
    };
  },
  methods: {
    switchTab(tab) {
      if (tab.key === this.value) return;
      uni.reLaunch({ url: tab.path });
    },
  },
};
</script>

<style lang="scss" scoped>
.cp-tabbar {
  position: fixed;
  left: 28rpx;
  right: 28rpx;
  bottom: calc(20rpx + env(safe-area-inset-bottom));
  z-index: 90;
  display: flex;
  align-items: center;
  padding: 10rpx 14rpx;
  background: rgba(23, 25, 31, 0.92);
  border: 1rpx solid rgba(244, 240, 230, 0.08);
  border-radius: 999rpx;
  box-shadow: 0 18rpx 48rpx rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 14rpx 0 10rpx;
    border-radius: 999rpx;
    transition: background 0.2s ease;

    &.is-active {
      background: linear-gradient(
        180deg,
        rgba(232, 180, 79, 0.16),
        rgba(232, 180, 79, 0.04)
      );
    }
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 44rpx;
    line-height: 1;
  }

  &__label {
    margin-top: 6rpx;
    font-size: 20rpx;
    letter-spacing: 2rpx;
    color: #787c87;
  }

  &__item.is-active &__label {
    color: #e8b44f;
  }
}
</style>