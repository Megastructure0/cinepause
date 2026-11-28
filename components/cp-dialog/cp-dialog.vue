<template>
  <view v-if="show" class="cp-dialog">
    <view class="cp-dialog__mask" @click="$emit('cancel')"></view>
    <view class="cp-dialog__panel">
      <text class="cp-dialog__title">{{ title }}</text>
      <text v-if="content" class="cp-dialog__content">{{ content }}</text>
      <view class="cp-dialog__actions">
        <view
          class="cp-dialog__btn cp-dialog__btn--ghost"
          @click="$emit('cancel')"
        >
          <text>{{ cancelText }}</text>
        </view>
        <view
          class="cp-dialog__btn cp-dialog__btn--primary"
          @click="$emit('confirm')"
        >
          <text>{{ confirmText }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: "cp-dialog",
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: "提示" },
    content: { type: String, default: "" },
    cancelText: { type: String, default: "取消" },
    confirmText: { type: String, default: "确定" },
  },
};
</script>

<style lang="scss" scoped>
.cp-dialog {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 130;
  display: flex;
  align-items: center;
  justify-content: center;

  &__mask {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: rgba(5, 6, 8, 0.7);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  &__panel {
    position: relative;
    width: 580rpx;
    padding: 44rpx 40rpx 36rpx;
    background: linear-gradient(180deg, #1b1e26 0%, #14161c 100%);
    border: 1rpx solid rgba(244, 240, 230, 0.09);
    border-radius: 32rpx;
    box-shadow: 0 30rpx 80rpx rgba(0, 0, 0, 0.6);
    animation: cp-dialog-in 0.2s ease-out;
  }

  &__title {
    display: block;
    font-size: 32rpx;
    font-weight: 600;
    color: $cp-text;
    text-align: center;
  }

  &__content {
    display: block;
    margin-top: 22rpx;
    font-size: 26rpx;
    line-height: 1.65;
    color: $cp-text-2;
    text-align: center;
  }

  &__actions {
    display: flex;
    margin-top: 44rpx;
  }

  &__btn {
    flex: 1;
    height: 84rpx;
    border-radius: 999rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
  }

  &__btn--ghost {
    background: rgba(244, 240, 230, 0.06);
    color: $cp-text-2;
    margin-right: 20rpx;
  }

  &__btn--primary {
    background: linear-gradient(135deg, #f3cd7a 0%, #d9a441 100%);
    color: #241a06;
    font-weight: 600;
  }
}

@keyframes cp-dialog-in {
  from {
    transform: scale(0.92);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>