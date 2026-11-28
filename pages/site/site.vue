<template>
  <view class="cp-page site">
    <!-- 导入 -->
    <view class="site__panel">
      <view class="site__panel-head">
        <view>
          <text class="site__panel-title">导入视频源</text>
          <text class="site__panel-desc">支持 JSON 格式的源地址</text>
        </view>
        <view class="site__toggle" @click="openImpSite">
          <u-icon
            :name="impSite ? 'close' : 'plus'"
            size="28"
            color="#E8B44F"
          ></u-icon>
          <text class="site__toggle-text">{{ impSite ? "收起" : "导入" }}</text>
        </view>
      </view>

      <view v-if="impSite" class="site__import">
        <input
          v-model="url"
          class="site__input"
          type="text"
          placeholder="粘贴 JSON 源地址，如 https://example.com/api.json"
          placeholder-class="site__input-ph"
        />
        <view class="site__import-btn" @click="importSiteEvent">导入</view>
      </view>
    </view>

    <!-- 青少年模式 -->
    <view class="site__mode">
      <view class="site__mode-main">
        <text class="site__mode-title">青少年模式</text>
        <text class="site__mode-desc">过滤敏感分类与关键词内容</text>
      </view>
      <u-switch
        v-model="R18"
        active-color="#E8B44F"
        inactive-color="#3A3D46"
        size="40"
        @change="R18Change"
      ></u-switch>
    </view>

    <!-- 列表 -->
    <view v-if="siteList.length" class="site__list">
      <view
        v-for="(item, idx) in siteList"
        :key="item.key || idx"
        class="site__card"
      >
        <view class="site__card-main">
          <view class="site__card-title-row">
            <text class="site__card-name">{{ item.name }}</text>
            <text v-if="item.group" class="site__card-group">{{ item.group }}</text>
          </view>
          <view class="site__card-meta">
            <text class="site__card-type">{{ item.type || "MacCMS" }}</text>
            <text class="site__card-status" :class="{ 'is-off': !item.isActive }">
              {{ item.isActive ? "已启用" : "已停用" }}
            </text>
          </view>
        </view>
        <view class="site__card-actions">
          <view
            v-if="idx !== 0"
            class="site__pin"
            @click="pushpinEvent(item, idx)"
          >
            <u-icon name="pushpin" size="24" color="#9A9EAA"></u-icon>
            <text class="site__pin-text">置顶</text>
          </view>
          <view v-else class="site__pin site__pin--disabled">
            <u-icon name="pushpin-fill" size="24" color="#E8B44F"></u-icon>
            <text class="site__pin-text site__pin-text--on">置顶</text>
          </view>
          <u-switch
            v-model="item.isActive"
            active-color="#E8B44F"
            inactive-color="#3A3D46"
            size="36"
            @change="switchChange(item)"
          ></u-switch>
        </view>
      </view>
    </view>

    <cp-empty
      v-else
      icon="empty-list"
      title="还没有视频源"
      desc="导入一个 JSON 源地址，开始构建你的片库"
    ></cp-empty>

    <view class="site__hint">
      视频源为第三方 MacCMS 接口，内容由其提供，与本应用无关
    </view>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import http from "../../utils/request.js";
import cpEmpty from "../../components/cp-empty/cp-empty.vue";

export default {
  components: { cpEmpty },
  data() {
    return {
      siteList: [],
      impSite: false,
      url: "",
      config: {},
      R18: false,
    };
  },
  methods: {
    toast(title, type = "success") {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type, duration: 2000 });
    },
    openImpSite() {
      this.url = "";
      this.impSite = !this.impSite;
    },
    async importSiteEvent() {
      const url = (this.url || "").trim();
      if (!url) return;
      const res = await http.site(url);
      if (Array.isArray(res) && res.length > 0) {
        await db.removeAll("site");
        for (const i of res) {
          await db.add("site", i);
        }
        this.getAllSite();
        this.impSite = false;
        this.toast("导入成功");
      } else {
        this.toast("导入失败，请检查源地址", "error");
      }
    },
    async R18Change(e) {
      this.config.R18 = e.value;
      const res = await db.update("setting", this.config);
      if (res.flag) this.toast("设置已保存");
      this.getSettingConfig();
    },
    async pushpinEvent(item, index) {
      if (index === 0) return;
      this.siteList.sort((x, y) =>
        x.key === item.key ? -1 : y.key === item.key ? 1 : 0
      );
      const res = await db.removeAll("site");
      if (res.flag) {
        for (const s of this.siteList) {
          await db.add("site", s);
        }
      }
      this.toast("已置顶");
    },
    async getAllSite() {
      const res = await db.getAll("site");
      if (res && res.flag && Array.isArray(res.data)) {
        this.siteList = res.data.filter(Boolean);
      } else {
        this.siteList = [];
      }
    },
    async switchChange(item) {
      await db.remove("site", item.key);
      const res = await db.add("site", item);
      await this.getAllSite();
      if (res.flag) this.toast(item.isActive ? "已启用" : "已停用");
    },
    async getSettingConfig() {
      const res = await db.get("setting", "config");
      if (res && res.flag && res.data) {
        this.config = res.data;
        this.R18 = !!res.data.R18;
      }
    },
  },
  onLoad() {
    this.getAllSite();
    this.getSettingConfig();
  },
};
</script>

<style lang="scss" scoped>
.site {
  padding: 24rpx 28rpx calc(60rpx + env(safe-area-inset-bottom));

  &__panel {
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    border-radius: $cp-radius;
    padding: 26rpx;
  }

  &__panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__panel-title {
    display: block;
    font-size: 29rpx;
    font-weight: 600;
    color: $cp-text;
  }

  &__panel-desc {
    display: block;
    margin-top: 8rpx;
    font-size: 21rpx;
    color: $cp-text-3;
  }

  &__toggle {
    display: flex;
    align-items: center;
    height: 56rpx;
    padding: 0 22rpx;
    border-radius: 999rpx;
    background: $cp-gold-soft;
    border: 1rpx solid $cp-gold-line;
  }

  &__toggle-text {
    margin-left: 8rpx;
    font-size: 23rpx;
    color: $cp-gold;
  }

  &__import {
    display: flex;
    align-items: center;
    margin-top: 22rpx;
  }

  &__input {
    flex: 1;
    height: 80rpx;
    padding: 0 24rpx;
    background: rgba(244, 240, 230, 0.04);
    border: 1rpx solid $cp-line;
    border-radius: 14rpx;
    font-size: 24rpx;
    color: $cp-text;
  }

  &__input-ph {
    color: #5c606b;
  }

  &__import-btn {
    margin-left: 16rpx;
    height: 80rpx;
    padding: 0 38rpx;
    border-radius: 14rpx;
    background: linear-gradient(135deg, #f3cd7a 0%, #d9a441 100%);
    color: #241a06;
    font-size: 26rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
  }

  &__mode {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 24rpx;
    padding: 26rpx;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    border-radius: $cp-radius;
  }

  &__mode-title {
    display: block;
    font-size: 28rpx;
    color: $cp-text;
  }

  &__mode-desc {
    display: block;
    margin-top: 6rpx;
    font-size: 21rpx;
    color: $cp-text-3;
  }

  &__list {
    margin-top: 24rpx;
  }

  &__card {
    display: flex;
    align-items: center;
    padding: 24rpx 26rpx;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    border-radius: $cp-radius;
    margin-bottom: 18rpx;
  }

  &__card-main {
    flex: 1;
    min-width: 0;
    margin-right: 18rpx;
  }

  &__card-title-row {
    display: flex;
    align-items: center;
  }

  &__card-name {
    font-size: 28rpx;
    font-weight: 600;
    color: $cp-text;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__card-group {
    margin-left: 14rpx;
    padding: 2rpx 12rpx;
    border-radius: 8rpx;
    background: rgba(244, 240, 230, 0.06);
    color: $cp-text-3;
    font-size: 19rpx;
    flex-shrink: 0;
  }

  &__card-meta {
    display: flex;
    align-items: center;
    margin-top: 12rpx;
  }

  &__card-type {
    font-size: 21rpx;
    color: $cp-text-3;
    margin-right: 16rpx;
  }

  &__card-status {
    font-size: 21rpx;
    color: $cp-success;

    &.is-off {
      color: $cp-text-3;
    }
  }

  &__card-actions {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  &__pin {
    display: flex;
    align-items: center;
    height: 52rpx;
    padding: 0 18rpx;
    margin-right: 18rpx;
    border-radius: 999rpx;
    background: rgba(244, 240, 230, 0.05);
    border: 1rpx solid $cp-line;
  }

  &__pin-text {
    margin-left: 6rpx;
    font-size: 21rpx;
    color: #9a9eaa;

    &--on {
      color: $cp-gold;
    }
  }

  &__hint {
    margin-top: 34rpx;
    text-align: center;
    font-size: 20rpx;
    color: #4d515b;
    letter-spacing: 1rpx;
  }
}
</style>