<template>
  <view v-if="show" class="cp-picker">
    <view class="cp-picker__mask" @click="close"></view>
    <view class="cp-picker__sheet">
      <view class="cp-picker__handle"></view>
      <view class="cp-picker__header">
        <text class="cp-picker__title">{{ title }}</text>
        <view class="cp-picker__close" @click="close">
          <u-icon name="close" size="34" color="#787C87"></u-icon>
        </view>
      </view>
      <scroll-view scroll-y class="cp-picker__scroll">
        <view
          v-for="(item, index) in list"
          :key="index"
          class="cp-picker__item"
          :class="{ 'is-active': item.value === value }"
          @click="choose(item)"
        >
          <view class="cp-picker__item-main">
            <text class="cp-picker__item-label">{{ item.label }}</text>
            <text v-if="item.desc" class="cp-picker__item-desc">{{ item.desc }}</text>
          </view>
          <u-icon
            v-if="item.value === value"
            name="checkmark"
            size="34"
            color="#E8B44F"
          ></u-icon>
        </view>
        <view v-if="!list || list.length === 0" class="cp-picker__empty">
          暂无选项
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
export default {
  name: "cp-picker",
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: "请选择" },
    list: { type: Array, default: () => [] },
    value: { type: [String, Number], default: "" },
  },
  methods: {
    close() {
      this.$emit("close");
    },
    choose(item) {
      this.$emit("confirm", item);
      this.$emit("close");
    },
  },
};
</script>

<style lang="scss" scoped>
.cp-picker {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 120;

  &__mask {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: rgba(5, 6, 8, 0.66);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  &__sheet {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(180deg, #171920 0%, #101218 100%);
    border-top: 1rpx solid rgba(244, 240, 230, 0.08);
    border-radius: 40rpx 40rpx 0 0;
    padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
    animation: cp-picker-up 0.24s ease-out;
    box-shadow: 0 -24rpx 60rpx rgba(0, 0, 0, 0.5);
  }

  &__handle {
    width: 72rpx;
    height: 8rpx;
    border-radius: 999rpx;
    background: rgba(244, 240, 230, 0.16);
    margin: 16rpx auto 0;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22rpx 34rpx 14rpx;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    color: $cp-text;
    letter-spacing: 1rpx;
  }

  &__close {
    width: 56rpx;
    height: 56rpx;
    border-radius: 50%;
    background: rgba(244, 240, 230, 0.06);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__scroll {
    max-height: 56vh;
    padding: 8rpx 24rpx 10rpx;
  }

  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 26rpx 20rpx;
    margin: 6rpx 0;
    border-radius: 20rpx;

    &.is-active {
      background: rgba(232, 180, 79, 0.1);
      border: 1rpx solid rgba(232, 180, 79, 0.3);
    }
  }

  &__item-main {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    margin-right: 20rpx;
  }

  &__item-label {
    font-size: 29rpx;
    color: $cp-text;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__item.is-active &__item-label {
    color: $cp-gold;
  }

  &__item-desc {
    margin-top: 6rpx;
    font-size: 22rpx;
    color: $cp-text-3;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__empty {
    padding: 60rpx 0 70rpx;
    text-align: center;
    color: $cp-text-3;
    font-size: 26rpx;
  }
}

@keyframes cp-picker-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>