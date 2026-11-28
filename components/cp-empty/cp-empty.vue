<template>
  <view class="cp-empty">
    <view class="cp-empty__icon">
      <u-icon :name="icon" size="100" color="#3B3F49"></u-icon>
    </view>
    <text class="cp-empty__title">{{ title }}</text>
    <text v-if="desc" class="cp-empty__desc">{{ desc }}</text>
    <view v-if="actionText" class="cp-empty__btn" @click="$emit('action')">
      <text class="cp-empty__btn-text">{{ actionText }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: "cp-empty",
  props: {
    icon: { type: String, default: "empty-data" },
    title: { type: String, default: "空空如也" },
    desc: { type: String, default: "" },
    actionText: { type: String, default: "" },
  },
};
</script>

<style lang="scss" scoped>
.cp-empty {
  padding: 140rpx 80rpx 100rpx;
  display: flex;
  flex-direction: column;
  align-items: center;

  &__icon {
    height: 120rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__title {
    margin-top: 26rpx;
    font-size: 30rpx;
    color: $cp-text-2;
    font-weight: 500;
    letter-spacing: 1rpx;
  }

  &__desc {
    margin-top: 14rpx;
    font-size: 24rpx;
    line-height: 1.6;
    color: $cp-text-3;
    text-align: center;
  }

  &__btn {
    margin-top: 40rpx;
    padding: 18rpx 56rpx;
    border-radius: 999rpx;
    border: 1rpx solid $cp-gold-line;
    background: $cp-gold-soft;
  }

  &__btn-text {
    font-size: 26rpx;
    color: $cp-gold;
    letter-spacing: 2rpx;
  }
}
</style>