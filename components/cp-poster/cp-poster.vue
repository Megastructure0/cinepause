<template>
  <view
    class="cp-poster"
    @click="$emit('select', item)"
    @longpress="$emit('hold', item)"
  >
    <view class="cp-poster__media">
      <image
        v-if="item.pic"
        class="cp-poster__img"
        :src="item.pic"
        mode="aspectFill"
        lazy-load
      ></image>
      <view v-else class="cp-poster__ph">
        <text class="cp-poster__ph-char">幕</text>
      </view>
      <view v-if="item.note" class="cp-poster__note">{{ item.note }}</view>
      <view class="cp-poster__scrim"></view>
    </view>
    <view class="cp-poster__body">
      <text class="cp-poster__title">{{ item.name }}</text>
      <view class="cp-poster__meta">
        <text v-if="item.type">{{ item.type }}</text>
        <text v-if="item.type && item.year" class="cp-poster__dot">·</text>
        <text v-if="item.year">{{ item.year }}</text>
        <text
          v-if="!item.type && !item.year && item.note"
          class="cp-poster__meta-dim"
          >{{ item.note }}</text
        >
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: "cp-poster",
  props: {
    item: { type: Object, default: () => ({}) },
  },
};
</script>

<style lang="scss" scoped>
.cp-poster {
  background: $cp-surface;
  border: 1rpx solid $cp-line;
  border-radius: $cp-radius;
  overflow: hidden;
  margin-bottom: 18rpx;

  &__media {
    position: relative;
    width: 100%;
    height: 464rpx;
    background: linear-gradient(160deg, #20232b, #14161b);
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__ph {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__ph-char {
    font-size: 72rpx;
    font-weight: 700;
    color: rgba(232, 180, 79, 0.35);
    letter-spacing: 4rpx;
  }

  &__note {
    position: absolute;
    top: 14rpx;
    left: 14rpx;
    max-width: 82%;
    padding: 6rpx 14rpx;
    border-radius: 999rpx;
    background: rgba(10, 11, 14, 0.72);
    border: 1rpx solid $cp-gold-line;
    color: $cp-gold-light;
    font-size: 20rpx;
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__scrim {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 90rpx;
    background: linear-gradient(180deg, rgba(10, 11, 14, 0), rgba(10, 11, 14, 0.38));
  }

  &__body {
    padding: 16rpx 18rpx 20rpx;
  }

  &__title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    min-height: 76rpx;
    font-size: 27rpx;
    line-height: 1.42;
    color: $cp-text;
  }

  &__meta {
    margin-top: 10rpx;
    display: flex;
    align-items: center;
    font-size: 21rpx;
    color: $cp-text-3;
    overflow: hidden;
    white-space: nowrap;
  }

  &__dot {
    margin: 0 8rpx;
  }

  &__meta-dim {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>