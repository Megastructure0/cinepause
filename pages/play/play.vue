<template>
  <view class="cp-page play">
    <!-- 播放器 -->
    <view class="play__stage">
      <video
        class="play__video"
        :src="url"
        :autoplay="true"
        :initial-time="initialTime"
        @timeupdate="videoTimeUpdateEvent"
        @error="videoError"
      ></video>
    </view>

    <view class="play__head">
      <text class="play__name">{{ detail.name || name }}</text>
      <view v-if="metaChips.length" class="play__meta">
        <text v-for="(m, i) in metaChips" :key="i" class="play__chip">{{ m }}</text>
      </view>
      <view class="play__actions">
        <view class="play__action" @click="starEvent">
          <u-icon
            :name="starShow ? 'star-fill' : 'star'"
            size="36"
            :color="starShow ? '#E8B44F' : '#A5A8B3'"
          ></u-icon>
          <text class="play__action-text" :class="{ 'is-on': starShow }">
            {{ starShow ? "已收藏" : "收藏" }}
          </text>
        </view>
        <view class="play__action" @click="copyLink">
          <u-icon name="attach" size="36" color="#A5A8B3"></u-icon>
          <text class="play__action-text">复制链接</text>
        </view>
        <view
          v-if="playList.length > 1"
          class="play__action"
          @click="pickEpisode"
        >
          <u-icon name="list" size="36" color="#A5A8B3"></u-icon>
          <text class="play__action-text">选集</text>
        </view>
      </view>
    </view>

    <!-- 剧集 -->
    <view v-if="playList.length > 1" class="play__episodes">
      <view class="play__section-head">
        <text class="play__section-title">选集</text>
        <text class="play__section-count">{{ playList.length }} 集</text>
      </view>
      <view class="play__ep-grid">
        <view
          v-for="(ep, idx) in playList"
          :key="idx"
          class="play__ep"
          :class="{ 'is-active': ep.value === url }"
          @click="switchEpisode(ep)"
        >
          <text class="play__ep-text">{{ ep.label }}</text>
        </view>
      </view>
    </view>

    <!-- 简介 -->
    <view v-if="detail.des" class="play__desc">
      <view class="play__section-head">
        <text class="play__section-title">简介</text>
      </view>
      <text class="play__desc-text">{{ detail.des }}</text>
    </view>

    <view class="play__info" v-if="detail.director || detail.actor">
      <view v-if="detail.director" class="play__info-row">
        <text class="play__info-label">导演</text>
        <text class="play__info-text">{{ detail.director }}</text>
      </view>
      <view v-if="detail.actor" class="play__info-row">
        <text class="play__info-label">主演</text>
        <text class="play__info-text">{{ detail.actor }}</text>
      </view>
    </view>

    <view class="play__hint">播放进度会自动保存，可在「播放记录」中续播</view>

    <cp-picker
      :show="playShow"
      title="选择剧集"
      :list="playList"
      :value="url"
      @close="playShow = false"
      @confirm="onEpConfirm"
    ></cp-picker>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import http from "../../utils/request.js";
import cpPicker from "../../components/cp-picker/cp-picker.vue";

export default {
  components: { cpPicker },
  data() {
    return {
      siteKey: "",
      id: "",
      name: "",
      url: "",
      initialTime: 0,
      detail: {},
      playList: [],
      playShow: false,
      starShow: false,
      videoUpdateCounter: 0,
    };
  },
  computed: {
    metaChips() {
      return [
        this.detail.year,
        this.detail.area,
        this.detail.lang,
        this.detail.type,
        this.detail.note,
      ].filter((v) => v && String(v).trim());
    },
  },
  methods: {
    toast(title, type = "error") {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type, duration: 2000 });
    },
    dec(v) {
      try {
        return decodeURIComponent(v || "");
      } catch (e) {
        return v || "";
      }
    },
    videoError() {
      this.toast("视频加载失败，试试其他剧集或更换源", "warning");
    },
    copyLink() {
      if (!this.url) return;
      uni.setClipboardData({
        data: this.url,
        success: () => this.toast("播放链接已复制", "success"),
      });
    },
    async videoTimeUpdateEvent(e) {
      this.videoUpdateCounter += 1;
      if (this.videoUpdateCounter % 40 === 0) {
        this.videoUpdateCounter = 0;
        await this.updateHistory(e.detail);
      }
    },
    async updateHistory(detail) {
      const res = await db.get("history", `${this.siteKey}-${this.id}`);
      if (res.flag) {
        res.data.currentTime = detail.currentTime;
        res.data.duration = detail.duration;
        await db.update("history", res.data);
      }
    },

    /* 剧集 */
    parsePlayList(res) {
      const arr = [];
      let num = 1;
      for (const line of res.m3u8List) {
        const parts = String(line).split("$");
        const label =
          res.m3u8List.length > 1 ? `第 ${num} 集` : this.detail.name || this.name;
        if (parts.length > 1) {
          for (const p of parts) {
            if (p.indexOf(".m3u8") >= 0 && p.startsWith("http")) {
              arr.push({ label, value: p });
              break;
            }
          }
        } else if (parts[0]) {
          arr.push({ label, value: parts[0] });
        }
        num++;
      }
      return arr;
    },
    async getDetail() {
      try {
        const res = await http.detail(this.siteKey, this.id);
        if (res && res.name) {
          if (!Array.isArray(res.m3u8List)) res.m3u8List = [];
          this.detail = res;
          this.playList = this.parsePlayList(res);
        }
      } catch (e) {
        /* 详情失败不影响当前播放 */
      }
    },
    pickEpisode() {
      this.playShow = true;
    },
    onEpConfirm(ep) {
      this.playShow = false;
      this.switchEpisode(ep);
    },
    async switchEpisode(ep) {
      if (!ep || ep.value === this.url) return;
      this.url = ep.value;
      uni.setNavigationBarTitle({ title: ep.label });
      const res = await db.get("history", `${this.siteKey}-${this.id}`);
      if (res.flag) {
        res.data.label = ep.label;
        res.data.url = ep.value;
        res.data.currentTime = 0;
        res.data.duration = 0;
        await db.update("history", res.data);
      }
    },

    /* 收藏 */
    async checkStar() {
      const res = await db.get("star", `${this.siteKey}-${this.id}`);
      this.starShow = res.flag;
    },
    async addStar() {
      if (!this.detail.name) return;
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
    this.siteKey = this.dec(opt.site);
    this.id = this.dec(opt.id);
    this.name = this.dec(opt.name);
    this.url = this.dec(opt.url);
    this.initialTime = Number(this.dec(opt.initialtime)) || 0;
    uni.setNavigationBarTitle({ title: this.name || "播放" });
    this.getDetail();
    this.checkStar();
  },
};
</script>

<style lang="scss" scoped>
.play {
  padding-bottom: 60rpx;

  &__stage {
    background: #000;
  }

  &__video {
    width: 100%;
    height: 422rpx;
  }

  &__head {
    padding: 30rpx 32rpx 8rpx;
  }

  &__name {
    display: block;
    font-size: 38rpx;
    font-weight: 700;
    color: $cp-text;
    line-height: 1.4;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    margin-top: 16rpx;
  }

  &__chip {
    padding: 5rpx 16rpx;
    margin: 0 12rpx 10rpx 0;
    border-radius: 999rpx;
    background: rgba(244, 240, 230, 0.05);
    border: 1rpx solid $cp-line;
    font-size: 21rpx;
    color: $cp-text-2;
  }

  &__actions {
    display: flex;
    margin-top: 20rpx;
  }

  &__action {
    display: flex;
    align-items: center;
    height: 64rpx;
    padding: 0 24rpx;
    margin-right: 18rpx;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    border-radius: 999rpx;
  }

  &__action-text {
    margin-left: 10rpx;
    font-size: 23rpx;
    color: $cp-text-2;

    &.is-on {
      color: $cp-gold;
    }
  }

  &__episodes {
    padding: 30rpx 32rpx 0;
  }

  &__section-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 20rpx;
  }

  &__section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: $cp-text;

    &::after {
      content: "";
      display: inline-block;
      width: 34rpx;
      height: 4rpx;
      margin-left: 14rpx;
      border-radius: 999rpx;
      background: $cp-gold;
      vertical-align: middle;
    }
  }

  &__section-count {
    font-size: 22rpx;
    color: $cp-text-3;
  }

  &__ep-grid {
    display: flex;
    flex-wrap: wrap;
    margin: 0 -8rpx;
  }

  &__ep {
    width: calc((100% - 64rpx) / 4);
    margin: 0 8rpx 16rpx;
    height: 70rpx;
    border-radius: 14rpx;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    display: flex;
    align-items: center;
    justify-content: center;

    &.is-active {
      background: $cp-gold-soft;
      border-color: $cp-gold-line;
    }
  }

  &__ep-text {
    font-size: 23rpx;
    color: $cp-text-2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 8rpx;
  }

  &__ep.is-active &__ep-text {
    color: $cp-gold;
  }

  &__desc {
    padding: 34rpx 32rpx 0;
  }

  &__desc-text {
    font-size: 25rpx;
    line-height: 1.75;
    color: $cp-text-2;
  }

  &__info {
    padding: 26rpx 32rpx 0;
  }

  &__info-row {
    display: flex;
    margin-bottom: 14rpx;
  }

  &__info-label {
    flex-shrink: 0;
    width: 92rpx;
    font-size: 24rpx;
    color: $cp-text-3;
  }

  &__info-text {
    flex: 1;
    font-size: 25rpx;
    line-height: 1.6;
    color: $cp-text-2;
  }

  &__hint {
    margin-top: 44rpx;
    text-align: center;
    font-size: 21rpx;
    color: #4d515b;
    letter-spacing: 1rpx;
  }
}
</style>