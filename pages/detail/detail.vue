<template>
  <view class="cp-page detail">
    <!-- 背景 -->
    <view v-if="detail.pic" class="detail__bg">
      <image class="detail__bg-img" :src="detail.pic" mode="aspectFill"></image>
      <view class="detail__bg-mask"></view>
    </view>
    <view v-else class="detail__bg detail__bg--fallback"></view>

    <view class="status-bar"></view>

    <!-- 顶部悬浮按钮 -->
    <view class="detail__nav">
      <view class="detail__nav-btn" @click="BackEvent">
        <u-icon name="arrow-left" size="36" color="#F4F0E6"></u-icon>
      </view>
      <view class="detail__nav-btn" @click="starEvent">
        <u-icon
          :name="starShow ? 'star-fill' : 'star'"
          size="36"
          :color="starShow ? '#E8B44F' : '#F4F0E6'"
        ></u-icon>
      </view>
    </view>

    <!-- 海报 -->
    <view class="detail__hero">
      <view class="detail__poster">
        <image
          v-if="detail.pic"
          class="detail__poster-img"
          :src="detail.pic"
          mode="aspectFill"
        ></image>
        <view v-else class="detail__poster-ph">
          <text class="detail__poster-ph-char">幕</text>
        </view>
      </view>
    </view>

    <!-- 信息抽屉 -->
    <view class="detail__sheet">
      <view class="detail__handle"></view>

      <view v-if="loadError" class="detail__error">
        <cp-empty
          icon="empty-wifi"
          title="详情加载失败"
          desc="可能是视频源暂时不可用，稍后再试试"
          action-text="返回"
          @action="BackEvent"
        ></cp-empty>
      </view>

      <block v-else>
        <text class="detail__title">{{ detail.name || "加载中…" }}</text>

        <view v-if="metaChips.length" class="detail__meta">
          <text
            v-for="(m, i) in metaChips"
            :key="i"
            class="detail__chip"
            >{{ m }}</text
          >
        </view>

        <view class="detail__actions">
          <view class="detail__play" @click="playEvent">
            <u-icon name="play-right-fill" size="34" color="#241A06"></u-icon>
            <text class="detail__play-text">{{ playBtnText }}</text>
          </view>
          <view
            class="detail__fav"
            :class="{ 'is-on': starShow }"
            @click="starEvent"
          >
            <u-icon
              :name="starShow ? 'star-fill' : 'star'"
              size="42"
              :color="starShow ? '#E8B44F' : '#A5A8B3'"
            ></u-icon>
          </view>
        </view>

        <view v-if="detail.director" class="detail__block">
          <text class="detail__block-label">导演</text>
          <text class="detail__block-text">{{ detail.director }}</text>
        </view>

        <view v-if="detail.actor" class="detail__block">
          <text class="detail__block-label">主演</text>
          <text class="detail__block-text">{{ detail.actor }}</text>
        </view>

        <view v-if="detail.des" class="detail__desc">
          <view class="detail__desc-head">
            <text class="detail__block-label">简介</text>
            <text class="detail__desc-toggle" @click="descOpen = !descOpen">
              {{ descOpen ? "收起" : "展开" }}
            </text>
          </view>
          <text class="detail__desc-text" :class="{ 'is-open': descOpen }">
            {{ detail.des }}
          </text>
        </view>

        <view class="detail__hint">内容来自所选视频源，与本应用无关</view>
      </block>
    </view>

    <cp-picker
      :show="playShow"
      title="选择剧集"
      :list="playList"
      @close="playShow = false"
      @confirm="playConfirm"
    ></cp-picker>

    <view v-if="!detail.name && !loadError" class="detail__loading">
      <u-loading mode="circle" color="#E8B44F" size="56"></u-loading>
    </view>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import http from "../../utils/request.js";
import cpPicker from "../../components/cp-picker/cp-picker.vue";
import cpEmpty from "../../components/cp-empty/cp-empty.vue";

export default {
  components: { cpPicker, cpEmpty },
  data() {
    return {
      siteKey: "",
      id: "",
      detail: {},
      playList: [],
      playShow: false,
      starShow: false,
      descOpen: false,
      loadError: false,
    };
  },
  computed: {
    metaChips() {
      return [this.detail.year, this.detail.area, this.detail.lang, this.detail.type, this.detail.note]
        .filter((v) => v && String(v).trim());
    },
    playBtnText() {
      if (!this.playList.length) return "暂无播放地址";
      return this.playList.length > 1
        ? `开始播放 · 共 ${this.playList.length} 集`
        : "立即播放";
    },
  },
  methods: {
    toast(title, type = "error") {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type, duration: 2000 });
    },
    BackEvent() {
      const pages = getCurrentPages ? getCurrentPages() : [];
      if (pages && pages.length > 1) {
        uni.navigateBack();
      } else {
        uni.reLaunch({ url: "/pages/home/home" });
      }
    },
    parsePlayList(res) {
      const arr = [];
      let num = 1;
      for (const line of res.m3u8List) {
        const parts = String(line).split("$");
        const label =
          res.m3u8List.length > 1 ? `第 ${num} 集` : this.detail.name;
        if (parts.length > 1) {
          for (const p of parts) {
            if (p.indexOf(".m3u8") >= 0 && p.startsWith("http")) {
              arr.push({
                label,
                value: p,
                extra: { site: this.siteKey, id: this.id },
              });
              break;
            }
          }
        } else if (parts[0]) {
          arr.push({
            label,
            value: parts[0],
            extra: { site: this.siteKey, id: this.id },
          });
        }
        num++;
      }
      return arr;
    },
    async getDetail() {
      this.loadError = false;
      try {
        const res = await http.detail(this.siteKey, this.id);
        if (!res || !res.name) {
          this.loadError = true;
          return;
        }
        if (!Array.isArray(res.m3u8List)) res.m3u8List = [];
        this.detail = res;
        this.playList = this.parsePlayList(res);
      } catch (e) {
        this.loadError = true;
      }
    },
    async playEvent() {
      if (!this.playList.length) {
        this.toast("该资源暂无可用播放地址", "warning");
        return;
      }
      if (this.playList.length <= 1) {
        await this.goPlay(this.playList[0]);
      } else {
        this.playShow = true;
      }
    },
    async playConfirm(item) {
      this.playShow = false;
      await this.goPlay(item);
    },
    async goPlay(item) {
      await this.addHistory(item.label, item.value);
      const url =
        `/pages/play/play?site=${encodeURIComponent(this.siteKey)}` +
        `&id=${encodeURIComponent(this.id)}` +
        `&name=${encodeURIComponent(item.label)}` +
        `&url=${encodeURIComponent(item.value)}`;
      uni.navigateTo({ url });
    },
    async addHistory(label, url) {
      let h = { ...this.detail };
      h.key = `${this.siteKey}-${this.id}`;
      h.label = label;
      h.url = url;
      const res = await db.get("history", h.key);
      if (res.flag) {
        h.currentTime = res.data.currentTime || 0;
        h.duration = res.data.duration || 0;
        await db.update("history", h);
      } else {
        await db.add("history", h);
      }
    },

    /* 收藏 */
    async checkStar() {
      const res = await db.get("star", `${this.siteKey}-${this.id}`);
      this.starShow = res.flag;
    },
    async addStar() {
      let s = { ...this.detail };
      s.key = `${this.siteKey}-${this.id}`;
      const res = await db.add("star", s);
      this.toast(res.flag ? "已加入收藏" : "收藏失败", res.flag ? "success" : "error");
      this.checkStar();
    },
    async removeStar() {
      const res = await db.remove("star", `${this.siteKey}-${this.id}`);
      this.toast(res.flag ? "已取消收藏" : "取消收藏失败", res.flag ? "success" : "error");
      this.checkStar();
    },
    starEvent() {
      if (this.starShow) this.removeStar();
      else this.addStar();
    },
  },
  onLoad(opt) {
    const dec = (v) => {
      try {
        return decodeURIComponent(v || "");
      } catch (e) {
        return v || "";
      }
    };
    this.siteKey = dec(opt.site);
    this.id = dec(opt.id);
    this.getDetail();
    this.checkStar();
  },
};
</script>

<style lang="scss" scoped>
.detail {
  position: relative;
  min-height: 100vh;
  padding-bottom: 60rpx;

  &__bg {
    position: fixed;
    top: 0;
    right: 0;
    left: 0;
    height: 72vh;
    z-index: 0;
    overflow: hidden;

    &--fallback {
      background: radial-gradient(
          120% 80% at 50% -10%,
          rgba(232, 180, 79, 0.16),
          rgba(10, 11, 14, 0) 60%
        ),
        $cp-bg;
    }

    &-img {
      width: 100%;
      height: 100%;
      filter: blur(30px) brightness(0.42) saturate(1.15);
      transform: scale(1.2);
    }

    &-mask {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      background: linear-gradient(
        180deg,
        rgba(10, 11, 14, 0.3) 0%,
        rgba(10, 11, 14, 0.7) 55%,
        $cp-bg 100%
      );
    }
  }

  &__nav {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22rpx 30rpx 0;
  }

  &__nav-btn {
    width: 76rpx;
    height: 76rpx;
    border-radius: 50%;
    background: rgba(20, 22, 28, 0.55);
    border: 1rpx solid rgba(244, 240, 230, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  &__hero {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 36rpx 0 56rpx;
  }

  &__poster {
    width: 320rpx;
    height: 456rpx;
    border-radius: 20rpx;
    overflow: hidden;
    border: 1rpx solid rgba(244, 240, 230, 0.16);
    box-shadow: 0 32rpx 80rpx rgba(0, 0, 0, 0.6),
      0 0 0 6rpx rgba(232, 180, 79, 0.08);
    background: linear-gradient(160deg, #23262f, #14161b);
  }

  &__poster-img {
    width: 100%;
    height: 100%;
  }

  &__poster-ph {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__poster-ph-char {
    font-size: 88rpx;
    font-weight: 700;
    color: rgba(232, 180, 79, 0.4);
  }

  &__sheet {
    position: relative;
    z-index: 2;
    margin-top: -36rpx;
    padding: 18rpx 36rpx calc(80rpx + env(safe-area-inset-bottom));
    background: linear-gradient(180deg, #13151b 0%, $cp-bg 70%);
    border-top: 1rpx solid rgba(244, 240, 230, 0.08);
    border-radius: $cp-radius-lg $cp-radius-lg 0 0;
    box-shadow: 0 -24rpx 60rpx rgba(0, 0, 0, 0.5);
    min-height: 50vh;
  }

  &__handle {
    width: 72rpx;
    height: 8rpx;
    border-radius: 999rpx;
    background: rgba(244, 240, 230, 0.16);
    margin: 4rpx auto 24rpx;
  }

  &__title {
    display: block;
    font-size: 44rpx;
    font-weight: 700;
    color: $cp-text;
    letter-spacing: 1rpx;
    line-height: 1.35;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    margin-top: 18rpx;
  }

  &__chip {
    padding: 6rpx 18rpx;
    margin: 0 12rpx 12rpx 0;
    border-radius: 999rpx;
    background: rgba(244, 240, 230, 0.05);
    border: 1rpx solid $cp-line;
    font-size: 22rpx;
    color: $cp-text-2;
  }

  &__actions {
    display: flex;
    align-items: center;
    margin-top: 12rpx;
  }

  &__play {
    flex: 1;
    height: 92rpx;
    border-radius: 999rpx;
    background: linear-gradient(135deg, #f3cd7a 0%, #d9a441 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 14rpx 34rpx rgba(217, 164, 65, 0.28);
  }

  &__play-text {
    margin-left: 14rpx;
    font-size: 30rpx;
    font-weight: 600;
    color: #241a06;
    letter-spacing: 1rpx;
  }

  &__fav {
    width: 92rpx;
    height: 92rpx;
    margin-left: 20rpx;
    border-radius: 50%;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    display: flex;
    align-items: center;
    justify-content: center;

    &.is-on {
      border-color: $cp-gold-line;
      background: $cp-gold-soft;
    }
  }

  &__block {
    display: flex;
    margin-top: 26rpx;
    line-height: 1.6;
  }

  &__block-label {
    flex-shrink: 0;
    width: 96rpx;
    font-size: 24rpx;
    color: $cp-text-3;
  }

  &__block-text {
    flex: 1;
    font-size: 25rpx;
    color: $cp-text-2;
  }

  &__desc {
    margin-top: 30rpx;
    padding: 26rpx 26rpx 22rpx;
    background: rgba(244, 240, 230, 0.03);
    border: 1rpx solid $cp-line;
    border-radius: 20rpx;
  }

  &__desc-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__desc-toggle {
    font-size: 23rpx;
    color: $cp-gold;
  }

  &__desc-text {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-top: 14rpx;
    font-size: 25rpx;
    line-height: 1.7;
    color: $cp-text-2;

    &.is-open {
      -webkit-line-clamp: 999;
    }
  }

  &__hint {
    margin-top: 40rpx;
    text-align: center;
    font-size: 21rpx;
    color: #4d515b;
    letter-spacing: 1rpx;
  }

  &__error {
    padding-top: 40rpx;
  }

  &__loading {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 4;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(10, 11, 14, 0.35);
  }
}
</style>