<template>
  <view class="cp-page me">
    <view class="status-bar"></view>

    <!-- 品牌 -->
    <view class="me__hero">
      <view class="me__logo">
        <text class="me__logo-char">幕</text>
      </view>
      <text class="me__name">幕间 Cinepause</text>
      <view class="me__tagline">
        <text class="me__tagline-text">在幕间，看一场好戏</text>
      </view>
      <text class="me__version">v{{ version }}</text>
    </view>

    <!-- 观影 -->
    <view class="me__group">
      <text class="me__group-title">观影</text>
      <view class="me__card">
        <view class="me__row" @click="openHistory">
          <view class="me__row-icon">
            <u-icon name="clock" size="34" color="#E8B44F"></u-icon>
          </view>
          <view class="me__row-main">
            <text class="me__row-title">播放记录</text>
            <text class="me__row-desc">继续上次的进度</text>
          </view>
          <u-icon name="arrow-right" size="26" color="#5C606B"></u-icon>
        </view>
        <view class="me__divider"></view>
        <view class="me__row" @click="openSite">
          <view class="me__row-icon">
            <u-icon name="server-man" size="34" color="#E8B44F"></u-icon>
          </view>
          <view class="me__row-main">
            <text class="me__row-title">视频源管理</text>
            <text class="me__row-desc">导入、启停与置顶视频源</text>
          </view>
          <u-icon name="arrow-right" size="26" color="#5C606B"></u-icon>
        </view>
      </view>
    </view>

    <!-- 数据 -->
    <view class="me__group">
      <text class="me__group-title">数据</text>
      <view class="me__card">
        <view class="me__row" @click="clearHistory">
          <view class="me__row-icon">
            <u-icon name="trash" size="34" color="#E8B44F"></u-icon>
          </view>
          <view class="me__row-main">
            <text class="me__row-title">清空播放记录</text>
            <text class="me__row-desc">删除全部观看进度</text>
          </view>
          <u-icon name="arrow-right" size="26" color="#5C606B"></u-icon>
        </view>
        <view class="me__divider"></view>
        <view class="me__row" @click="clearStar">
          <view class="me__row-icon">
            <u-icon name="star" size="34" color="#E8B44F"></u-icon>
          </view>
          <view class="me__row-main">
            <text class="me__row-title">清空收藏夹</text>
            <text class="me__row-desc">删除全部收藏影片</text>
          </view>
          <u-icon name="arrow-right" size="26" color="#5C606B"></u-icon>
        </view>
      </view>
    </view>

    <!-- 其他 -->
    <view class="me__group">
      <text class="me__group-title">其他</text>
      <view class="me__card">
        <view class="me__row" @click="resetApp">
          <view class="me__row-icon me__row-icon--danger">
            <u-icon name="reload" size="34" color="#FF6B6B"></u-icon>
          </view>
          <view class="me__row-main">
            <text class="me__row-title">重置软件</text>
            <text class="me__row-desc">清空全部数据并恢复默认设置</text>
          </view>
          <u-icon name="arrow-right" size="26" color="#5C606B"></u-icon>
        </view>
        <view class="me__divider"></view>
        <view class="me__row">
          <view class="me__row-icon">
            <u-icon name="info-circle" size="34" color="#E8B44F"></u-icon>
          </view>
          <view class="me__row-main">
            <text class="me__row-title">关于</text>
            <text class="me__row-desc">基于 uni-app + uView 构建</text>
          </view>
          <text class="me__row-value">v{{ version }}</text>
        </view>
      </view>
    </view>

    <!-- 底部说明 -->
    <view class="me__footer">
      <text class="me__disclaimer">
        所有资源来自所选视频源，本应用不参与任何资源制作、上传与储存，禁止传播违法内容。本软件仅供学习参考，请于安装后 24 小时内删除。
      </text>
      <text class="me__credit">
        致敬原作 ZY-Player-APP · MIT License · UI 重构 by Arctic
      </text>
    </view>

    <cp-tabbar value="me"></cp-tabbar>

    <cp-dialog
      :show="dialog.show"
      :title="dialog.title"
      :content="dialog.content"
      :confirm-text="dialog.confirmText"
      @cancel="dialog.show = false"
      @confirm="onDialogConfirm"
    ></cp-dialog>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import cpTabbar from "../../components/cp-tabbar/cp-tabbar.vue";
import cpDialog from "../../components/cp-dialog/cp-dialog.vue";

export default {
  components: { cpTabbar, cpDialog },
  data() {
    return {
      version: "1.0.0",
      action: "",
      dialog: {
        show: false,
        title: "",
        content: "",
        confirmText: "确定",
      },
    };
  },
  methods: {
    toast(title, type = "success") {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type, duration: 1800 });
    },
    openHistory() {
      uni.navigateTo({ url: "/pages/history/history" });
    },
    openSite() {
      uni.navigateTo({ url: "/pages/site/site" });
    },
    clearHistory() {
      this.action = "clearHistory";
      this.dialog = {
        show: true,
        title: "清空播放记录",
        content: "将删除全部观看进度，此操作不可恢复。",
        confirmText: "清空",
      };
    },
    clearStar() {
      this.action = "clearStar";
      this.dialog = {
        show: true,
        title: "清空收藏夹",
        content: "将删除全部收藏影片，此操作不可恢复。",
        confirmText: "清空",
      };
    },
    resetApp() {
      this.action = "reset";
      this.dialog = {
        show: true,
        title: "重置软件",
        content: "将清空收藏、播放记录、已导入的视频源，并恢复默认设置。",
        confirmText: "重置",
      };
    },
    async onDialogConfirm() {
      const action = this.action;
      this.dialog.show = false;
      if (action === "clearHistory") {
        const res = await db.removeAll("history");
        this.toast(res.flag ? "播放记录已清空" : "没有可清空的记录", res.flag ? "success" : "warning");
      } else if (action === "clearStar") {
        const res = await db.removeAll("star");
        this.toast(res.flag ? "收藏夹已清空" : "收藏夹是空的", res.flag ? "success" : "warning");
      } else if (action === "reset") {
        await db.clearDB();
        await db.reset("site");
        await db.reset("setting");
        this.toast("已恢复初始状态");
        setTimeout(() => {
          uni.reLaunch({ url: "/pages/home/home" });
        }, 800);
      }
      this.action = "";
    },
  },
};
</script>

<style lang="scss" scoped>
.me {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));

  &__hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 50rpx 0 44rpx;
  }

  &__logo {
    width: 132rpx;
    height: 132rpx;
    border-radius: 40rpx;
    background: linear-gradient(160deg, #1f222b 0%, #121419 100%);
    border: 1rpx solid rgba(232, 180, 79, 0.4);
    box-shadow: 0 18rpx 44rpx rgba(0, 0, 0, 0.5),
      0 0 0 6rpx rgba(232, 180, 79, 0.06);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }

  &__logo-char {
    font-size: 60rpx;
    font-weight: 700;
    color: $cp-gold;
    letter-spacing: 2rpx;
    text-shadow: 0 6rpx 18rpx rgba(232, 180, 79, 0.35);
  }

  &__name {
    margin-top: 26rpx;
    font-size: 38rpx;
    font-weight: 700;
    letter-spacing: 2rpx;
    color: $cp-text;
  }

  &__tagline {
    margin-top: 12rpx;
  }

  &__tagline-text {
    font-size: 22rpx;
    letter-spacing: 4rpx;
    color: $cp-text-3;
  }

  &__version {
    margin-top: 16rpx;
    font-size: 20rpx;
    color: #4d515b;
    letter-spacing: 2rpx;
  }

  &__group {
    padding: 22rpx 30rpx 0;
  }

  &__group-title {
    display: block;
    margin-bottom: 16rpx;
    padding-left: 8rpx;
    font-size: 22rpx;
    letter-spacing: 4rpx;
    color: $cp-text-3;
  }

  &__card {
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    border-radius: $cp-radius;
    overflow: hidden;
  }

  &__row {
    display: flex;
    align-items: center;
    padding: 26rpx 26rpx;
  }

  &__row-icon {
    width: 68rpx;
    height: 68rpx;
    border-radius: 18rpx;
    background: $cp-gold-soft;
    border: 1rpx solid rgba(232, 180, 79, 0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    &--danger {
      background: rgba(255, 107, 107, 0.08);
      border-color: rgba(255, 107, 107, 0.18);
    }
  }

  &__row-main {
    flex: 1;
    min-width: 0;
    padding: 0 22rpx;
    display: flex;
    flex-direction: column;
  }

  &__row-title {
    font-size: 28rpx;
    color: $cp-text;
  }

  &__row-desc {
    margin-top: 6rpx;
    font-size: 21rpx;
    color: $cp-text-3;
  }

  &__row-value {
    font-size: 22rpx;
    color: $cp-text-3;
  }

  &__divider {
    height: 1rpx;
    margin-left: 116rpx;
    background: $cp-line;
  }

  &__footer {
    padding: 46rpx 44rpx 0;
  }

  &__disclaimer {
    display: block;
    font-size: 20rpx;
    line-height: 1.7;
    color: #4d515b;
    text-align: center;
  }

  &__credit {
    display: block;
    margin-top: 18rpx;
    font-size: 20rpx;
    color: #3f434c;
    text-align: center;
    letter-spacing: 1rpx;
  }
}
</style>