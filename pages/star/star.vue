<template>
  <view class="cp-page star">
    <view class="status-bar"></view>

    <view class="star__head">
      <view>
        <text class="star__head-cn">收藏</text>
        <view class="star__head-en-wrap">
          <text class="star__head-en">MY COLLECTION</text>
          <view class="star__head-line"></view>
        </view>
      </view>
      <text v-if="starList.length" class="star__count">
        {{ starList.length }} 部
      </text>
    </view>

    <view v-if="starList.length" class="star__feed">
      <view class="star__col">
        <cp-poster
          v-for="(item, idx) in leftCol"
          :key="'l' + idx"
          :item="item"
          @select="openDetail"
          @hold="onLongPress"
        ></cp-poster>
      </view>
      <view class="star__col">
        <cp-poster
          v-for="(item, idx) in rightCol"
          :key="'r' + idx"
          :item="item"
          @select="openDetail"
          @hold="onLongPress"
        ></cp-poster>
      </view>
    </view>

    <cp-empty
      v-else
      icon="empty-favor"
      title="还没有收藏"
      desc="在详情页点亮星标，影片会出现在这里"
      action-text="去逛逛"
      @action="goHome"
    ></cp-empty>

    <view v-if="starList.length" class="star__tip">长按海报可取消收藏</view>

    <cp-tabbar value="star"></cp-tabbar>

    <cp-dialog
      :show="removeShow"
      title="取消收藏"
      :content="removeTarget ? '将「' + removeTarget.name + '」从收藏中移除？' : ''"
      confirm-text="移除"
      @cancel="removeShow = false"
      @confirm="confirmRemove"
    ></cp-dialog>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import cpPoster from "../../components/cp-poster/cp-poster.vue";
import cpTabbar from "../../components/cp-tabbar/cp-tabbar.vue";
import cpEmpty from "../../components/cp-empty/cp-empty.vue";
import cpDialog from "../../components/cp-dialog/cp-dialog.vue";

export default {
  components: { cpPoster, cpTabbar, cpEmpty, cpDialog },
  data() {
    return {
      starList: [],
      removeShow: false,
      removeTarget: null,
      suppressClickUntil: 0,
    };
  },
  computed: {
    leftCol() {
      return this.starList.filter((item, i) => i % 2 === 0);
    },
    rightCol() {
      return this.starList.filter((item, i) => i % 2 === 1);
    },
  },
  methods: {
    toast(title, type = "success") {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type, duration: 1800 });
    },
    goHome() {
      uni.reLaunch({ url: "/pages/home/home" });
    },
    async getAllStar() {
      const res = await db.getAll("star");
      if (res && res.flag && Array.isArray(res.data)) {
        this.starList = res.data.filter(Boolean);
      } else {
        this.starList = [];
      }
    },
    openDetail(item) {
      if (Date.now() < this.suppressClickUntil) return;
      if (!item || !item.key) return;
      const key = String(item.key);
      const index = key.indexOf("-");
      const site = key.slice(0, index);
      const id = key.slice(index + 1);
      uni.navigateTo({
        url: `/pages/detail/detail?site=${encodeURIComponent(
          site
        )}&id=${encodeURIComponent(id)}`,
      });
    },
    onLongPress(item) {
      this.suppressClickUntil = Date.now() + 800;
      this.removeTarget = item;
      this.removeShow = true;
    },
    async confirmRemove() {
      if (!this.removeTarget) return;
      const res = await db.remove("star", this.removeTarget.key);
      this.removeShow = false;
      this.removeTarget = null;
      this.toast(res.flag ? "已取消收藏" : "操作失败", res.flag ? "success" : "error");
      this.getAllStar();
    },
  },
  onShow() {
    this.getAllStar();
  },
};
</script>

<style lang="scss" scoped>
.star {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));

  &__head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 28rpx 30rpx 6rpx;
  }

  &__head-cn {
    font-size: 54rpx;
    font-weight: 700;
    letter-spacing: 8rpx;
    color: $cp-text;
    line-height: 1;
  }

  &__head-en-wrap {
    margin-top: 14rpx;
  }

  &__head-en {
    font-size: 18rpx;
    letter-spacing: 6rpx;
    color: $cp-gold;
    line-height: 1;
  }

  &__head-line {
    margin-top: 8rpx;
    height: 2rpx;
    width: 100%;
    background: linear-gradient(90deg, $cp-gold, rgba(232, 180, 79, 0));
  }

  &__count {
    font-size: 22rpx;
    color: $cp-text-3;
    letter-spacing: 1rpx;
  }

  &__feed {
    display: flex;
    align-items: flex-start;
    padding: 30rpx 24rpx 0;
  }

  &__col {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;

    &:first-child {
      margin-right: 18rpx;
    }
  }

  &__tip {
    padding: 26rpx 0 10rpx;
    text-align: center;
    font-size: 21rpx;
    color: #4d515b;
    letter-spacing: 1rpx;
  }
}
</style>