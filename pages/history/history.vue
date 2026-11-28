<template>
  <view class="cp-page history">
    <view v-if="historyList.length" class="history__list">
      <view
        v-for="(item, idx) in historyList"
        :key="idx"
        class="history__card"
        @click="playVideo(item)"
        @longpress="onLongPress(item)"
      >
        <view class="history__thumb">
          <image
            v-if="item.pic"
            class="history__thumb-img"
            :src="item.pic"
            mode="aspectFill"
          ></image>
          <view v-else class="history__thumb-ph">
            <text class="history__thumb-char">幕</text>
          </view>
        </view>
        <view class="history__body">
          <text class="history__name">{{ item.name }}</text>
          <view class="history__meta">
            <text v-if="item.label" class="history__label">{{ item.label }}</text>
            <text v-if="item.type" class="history__type">{{ item.type }}</text>
            <text v-if="item.year" class="history__type">{{ item.year }}</text>
          </view>
          <view class="history__progress">
            <view class="history__bar">
              <view
                class="history__bar-fill"
                :style="{ width: getProgress(item) + '%' }"
              ></view>
            </view>
            <text class="history__percent">
              {{ Number(getProgress(item)) > 0 ? "已看 " + getProgress(item) + "%" : "尚未开始" }}
            </text>
          </view>
        </view>
        <view class="history__play">
          <u-icon name="play-right-fill" size="30" color="#241A06"></u-icon>
        </view>
      </view>
      <view class="history__tip">长按记录可删除</view>
    </view>

    <cp-empty
      v-else
      icon="empty-history"
      title="还没有播放记录"
      desc="看过的影片会出现在这里，支持断点续播"
      action-text="去逛逛"
      @action="goHome"
    ></cp-empty>

    <cp-dialog
      :show="removeShow"
      title="删除记录"
      :content="removeTarget ? '删除「' + removeTarget.name + '」的播放记录？' : ''"
      confirm-text="删除"
      @cancel="removeShow = false"
      @confirm="confirmRemove"
    ></cp-dialog>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import cpEmpty from "../../components/cp-empty/cp-empty.vue";
import cpDialog from "../../components/cp-dialog/cp-dialog.vue";

export default {
  components: { cpEmpty, cpDialog },
  data() {
    return {
      historyList: [],
      removeShow: false,
      removeTarget: null,
      suppressClickUntil: 0,
    };
  },
  methods: {
    toast(title, type = "success") {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type, duration: 1800 });
    },
    goHome() {
      uni.reLaunch({ url: "/pages/home/home" });
    },
    getProgress(item) {
      if (item && item.currentTime && item.duration) {
        const p = (100 * item.currentTime) / item.duration;
        return Math.min(100, Math.max(0, Math.round(p)));
      }
      return 0;
    },
    async getAllHistory() {
      const res = await db.getAll("history");
      if (res && res.flag && Array.isArray(res.data)) {
        this.historyList = res.data.filter(Boolean).reverse();
      } else {
        this.historyList = [];
      }
    },
    playVideo(item) {
      if (Date.now() < this.suppressClickUntil) return;
      if (!item || !item.key) return;
      const key = String(item.key);
      const index = key.indexOf("-");
      const site = key.slice(0, index);
      const id = key.slice(index + 1);
      const url =
        `/pages/play/play?site=${encodeURIComponent(site)}` +
        `&id=${encodeURIComponent(id)}` +
        `&name=${encodeURIComponent(item.label || item.name || "")}` +
        `&url=${encodeURIComponent(item.url || "")}` +
        `&initialtime=${encodeURIComponent(item.currentTime || 0)}`;
      uni.navigateTo({ url });
    },
    onLongPress(item) {
      this.suppressClickUntil = Date.now() + 800;
      this.removeTarget = item;
      this.removeShow = true;
    },
    async confirmRemove() {
      if (!this.removeTarget) return;
      const res = await db.remove("history", this.removeTarget.key);
      this.removeShow = false;
      this.removeTarget = null;
      this.toast(res.flag ? "已删除" : "操作失败", res.flag ? "success" : "error");
      this.getAllHistory();
    },
  },
  onShow() {
    this.getAllHistory();
  },
};
</script>

<style lang="scss" scoped>
.history {
  padding: 24rpx 28rpx calc(60rpx + env(safe-area-inset-bottom));

  &__card {
    display: flex;
    align-items: center;
    padding: 20rpx;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    border-radius: $cp-radius;
    margin-bottom: 20rpx;
  }

  &__thumb {
    width: 132rpx;
    height: 186rpx;
    border-radius: 14rpx;
    overflow: hidden;
    flex-shrink: 0;
    background: linear-gradient(160deg, #23262f, #14161b);
  }

  &__thumb-img {
    width: 100%;
    height: 100%;
  }

  &__thumb-ph {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__thumb-char {
    font-size: 44rpx;
    font-weight: 700;
    color: rgba(232, 180, 79, 0.35);
  }

  &__body {
    flex: 1;
    min-width: 0;
    padding: 0 22rpx;
  }

  &__name {
    display: block;
    font-size: 29rpx;
    font-weight: 600;
    color: $cp-text;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    display: flex;
    align-items: center;
    margin-top: 12rpx;
    flex-wrap: wrap;
  }

  &__label {
    font-size: 21rpx;
    color: $cp-gold;
    border: 1rpx solid $cp-gold-line;
    background: $cp-gold-soft;
    border-radius: 8rpx;
    padding: 2rpx 12rpx;
    margin-right: 12rpx;
  }

  &__type {
    font-size: 21rpx;
    color: $cp-text-3;
    margin-right: 14rpx;
  }

  &__progress {
    margin-top: 20rpx;
  }

  &__bar {
    height: 6rpx;
    border-radius: 999rpx;
    background: rgba(244, 240, 230, 0.08);
    overflow: hidden;
  }

  &__bar-fill {
    height: 100%;
    border-radius: 999rpx;
    background: linear-gradient(90deg, #b98a2e, #f3cd7a);
  }

  &__percent {
    display: block;
    margin-top: 10rpx;
    font-size: 20rpx;
    color: $cp-text-3;
  }

  &__play {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background: linear-gradient(135deg, #f3cd7a 0%, #d9a441 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 20rpx rgba(217, 164, 65, 0.25);
  }

  &__tip {
    padding: 16rpx 0 10rpx;
    text-align: center;
    font-size: 21rpx;
    color: #4d515b;
    letter-spacing: 1rpx;
  }
}
</style>