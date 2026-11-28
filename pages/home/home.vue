<template>
  <view class="cp-page home">
    <view class="status-bar"></view>

    <!-- 品牌区 -->
    <view class="home__brand">
      <view class="home__brand-main">
        <text class="home__brand-cn">幕间</text>
        <view class="home__brand-en-wrap">
          <text class="home__brand-en">CINEPAUSE</text>
          <view class="home__brand-line"></view>
        </view>
      </view>
      <view class="home__brand-actions">
        <view
          class="home__icon-btn"
          @click="goPage('/pages/history/history')"
        >
          <u-icon name="clock" size="36" color="#C9CCD4"></u-icon>
        </view>
        <view class="home__icon-btn" @click="goPage('/pages/site/site')">
          <u-icon name="server-man" size="36" color="#C9CCD4"></u-icon>
        </view>
      </view>
    </view>

    <!-- 搜索 -->
    <view class="home__search">
      <view class="search-pill" :class="{ 'is-focus': searchFocus }">
        <u-icon name="search" size="34" color="#7B7F8B"></u-icon>
        <input
          v-model="search"
          class="search-pill__input"
          confirm-type="search"
          placeholder="搜索影片 / 演员 / 导演"
          placeholder-class="search-pill__ph"
          @confirm="searchEvent"
          @focus="searchFocus = true"
          @blur="searchFocus = false"
        />
        <view v-if="search" class="search-pill__clear" @click="clearSearch">
          <u-icon name="close-circle-fill" size="32" color="#5C606B"></u-icon>
        </view>
        <view class="search-pill__btn" @click="searchEvent">搜索</view>
      </view>
    </view>

    <!-- 筛选项 -->
    <view class="home__chips">
      <view class="chip" @click="openSitePicker">
        <text class="chip__label">源</text>
        <text class="chip__value">{{ site.name || "未选择" }}</text>
        <u-icon name="arrow-down-fill" size="18" color="#9A9EAA"></u-icon>
      </view>
      <view class="chip" @click="openTypePicker">
        <text class="chip__label">分类</text>
        <text class="chip__value">{{ type.name || "最新" }}</text>
        <u-icon name="arrow-down-fill" size="18" color="#9A9EAA"></u-icon>
      </view>
      <text v-if="recordcount" class="home__count">{{ recordcount }} 部</text>
    </view>

    <!-- 搜索结果提示 -->
    <view v-if="searchMode" class="home__feed-label">
      <text class="home__feed-title">「{{ lastQuery }}」搜索结果</text>
      <text class="home__feed-reset" @click="clearSearch">清除</text>
    </view>

    <!-- 海报流 -->
    <view v-if="flowList.length" class="home__feed">
      <view class="home__col">
        <cp-poster
          v-for="(item, idx) in leftCol"
          :key="'l' + idx"
          :item="item"
          @select="openDetail"
        ></cp-poster>
      </view>
      <view class="home__col">
        <cp-poster
          v-for="(item, idx) in rightCol"
          :key="'r' + idx"
          :item="item"
          @select="openDetail"
        ></cp-poster>
      </view>
    </view>

    <view v-else-if="loading" class="home__loading">
      <u-loading mode="circle" color="#E8B44F" size="44"></u-loading>
      <text class="home__loading-text">正在连接片库…</text>
    </view>

    <cp-empty
      v-else
      :icon="empty.icon"
      :title="empty.title"
      :desc="empty.desc"
      :action-text="empty.actionText"
      @action="onEmptyAction"
    ></cp-empty>

    <view v-if="flowList.length && !searchMode" class="home__footer">
      <text v-if="loadStatus === 'loading'">正在加载…</text>
      <text v-else-if="loadStatus === 'nomore'">— 已经到底了 —</text>
      <text v-else>上拉加载更多</text>
    </view>
    <view v-if="searchMode && flowList.length" class="home__footer">
      <text>共 {{ flowList.length }} 条结果</text>
    </view>

    <cp-tabbar value="home"></cp-tabbar>

    <cp-picker
      :show="sitePickerShow"
      title="选择视频源"
      :list="siteOptions"
      :value="site.key"
      @close="sitePickerShow = false"
      @confirm="onSiteConfirm"
    ></cp-picker>

    <cp-picker
      :show="typePickerShow"
      title="选择分类"
      :list="typeOptions"
      :value="type.tid"
      @close="typePickerShow = false"
      @confirm="onTypeConfirm"
    ></cp-picker>

    <view v-if="mask" class="home__mask">
      <u-loading mode="circle" color="#E8B44F" size="56"></u-loading>
      <text class="home__mask-text">正在搜索…</text>
    </view>

    <u-toast ref="uToast"></u-toast>
  </view>
</template>

<script>
import db from "../../utils/database.js";
import http from "../../utils/request.js";
import cpPoster from "../../components/cp-poster/cp-poster.vue";
import cpTabbar from "../../components/cp-tabbar/cp-tabbar.vue";
import cpPicker from "../../components/cp-picker/cp-picker.vue";
import cpEmpty from "../../components/cp-empty/cp-empty.vue";

const CLASS_TO_HIDE = ["电影", "电影片", "电视剧", "连续剧", "综艺", "动漫"];
const R18_KEY_WORDS = [
  "伦理", "论理", "倫理", "福利", "激情", "理论", "写真",
  "情色", "美女", "街拍", "赤足", "性感", "里番",
];

export default {
  components: { cpPoster, cpTabbar, cpPicker, cpEmpty },
  data() {
    return {
      // 搜索
      search: "",
      searchFocus: false,
      searchMode: false,
      lastQuery: "",
      mask: false,
      // 源与分类
      siteList: [],
      site: {},
      sitePickerShow: false,
      typeList: [],
      type: { name: "最新", tid: 0 },
      typePickerShow: false,
      // 列表
      flowList: [],
      recordcount: 0,
      pageCount: 1,
      page: 1,
      loading: false,
      loadingMore: false,
      loadStatus: "more", // more | loading | nomore
      inited: false,
    };
  },
  computed: {
    leftCol() {
      return this.flowList.filter((item, i) => i % 2 === 0);
    },
    rightCol() {
      return this.flowList.filter((item, i) => i % 2 === 1);
    },
    siteOptions() {
      return this.siteList.map((s) => ({
        label: s.name,
        value: s.key,
        desc: s.group ? "分组 · " + s.group : s.type || "",
      }));
    },
    typeOptions() {
      return this.typeList.map((t) => ({
        label: t.name,
        value: t.tid,
      }));
    },
    empty() {
      if (this.searchMode) {
        return {
          icon: "empty-search",
          title: "没有找到相关内容",
          desc: "换个关键词试试，或切换视频源",
          actionText: "清除搜索",
        };
      }
      if (!this.siteList.length) {
        return {
          icon: "empty-wifi",
          title: "还没有可用的视频源",
          desc: "导入或启用一个视频源，开始你的观影之旅",
          actionText: "去源管理",
        };
      }
      return {
        icon: "empty-data",
        title: "片库暂时没有内容",
        desc: "切换分类或更换视频源试试",
        actionText: "",
      };
    },
  },
  methods: {
    toast(title) {
      this.$refs.uToast &&
        this.$refs.uToast.show({ title, type: "error", duration: 2300 });
    },
    goPage(url) {
      uni.navigateTo({ url });
    },
    onEmptyAction() {
      if (this.searchMode) {
        this.clearSearch();
      } else {
        this.goPage("/pages/site/site");
      }
    },

    /* ---------------- 源与分类 ---------------- */
    async loadSites() {
      const res = await db.getAll("site");
      const all = res && res.flag && Array.isArray(res.data) ? res.data : [];
      this.siteList = all.filter((s) => s && s.isActive);
      if (!this.siteList.length) {
        this.site = {};
        return;
      }
      const keep = this.site && this.site.key
        ? this.siteList.find((s) => s.key === this.site.key)
        : null;
      this.site = keep || this.siteList[0];
    },
    async loadCategories() {
      this.typeList = [{ name: "最新", tid: 0 }];
      this.type = this.typeList[0];
      if (!this.site || !this.site.key) return;
      const res = await http.class(this.site.key);
      if (Array.isArray(res)) {
        res.forEach((ele) => {
          if (ele && ele.name && !CLASS_TO_HIDE.includes(ele.name)) {
            this.typeList.push(ele);
          }
        });
      }
    },
    openSitePicker() {
      if (!this.siteList.length) {
        this.goPage("/pages/site/site");
        return;
      }
      this.sitePickerShow = true;
    },
    openTypePicker() {
      this.typePickerShow = true;
    },
    async onSiteConfirm(item) {
      this.sitePickerShow = false;
      const found = this.siteList.find((s) => s.key === item.value);
      if (!found || (this.site && found.key === this.site.key)) return;
      this.site = found;
      this.searchMode = false;
      this.search = "";
      this.lastQuery = "";
      this.mask = true;
      await this.loadCategories();
      await this.refreshList();
      uni.pageScrollTo({ scrollTop: 0, duration: 0 });
      this.mask = false;
    },
    async onTypeConfirm(item) {
      this.typePickerShow = false;
      this.type = { name: item.label, tid: item.value };
      this.searchMode = false;
      this.search = "";
      this.loading = true;
      await this.refreshList();
      uni.pageScrollTo({ scrollTop: 0, duration: 0 });
      this.loading = false;
    },

    /* ---------------- 列表加载 ---------------- */
    async getMeta() {
      if (!this.site || !this.site.key) return;
      const meta = await http.page(this.site.key, this.type.tid || undefined);
      if (meta && meta.pagecount !== undefined) {
        this.pageCount = Number(meta.pagecount) || 1;
        this.recordcount = Number(meta.recordcount) || 0;
      }
    },
    async fetchPage(pg) {
      if (!this.site || !this.site.key) return { ok: false, items: [] };
      const res = await http.list(this.site.key, pg, this.type.tid || undefined);
      if (!Array.isArray(res)) return { ok: false, items: [] };
      const configRes = await db.get("setting", "config");
      const r18 =
        configRes && configRes.flag && configRes.data
          ? !!configRes.data.R18
          : false;
      const items = res.filter((item) => {
        if (!item || !item.name) return false;
        if (!r18) return true;
        const hitName = R18_KEY_WORDS.some((k) => item.name.includes(k));
        const hitType =
          item.type && R18_KEY_WORDS.some((k) => item.type.includes(k));
        return !hitName && !hitType;
      });
      return { ok: true, items };
    },
    async refreshList() {
      if (!this.site || !this.site.key) return;
      this.flowList = [];
      this.page = 1;
      this.loadStatus = "more";
      await this.getMeta();
      let pg = 1;
      let guard = 0;
      while (pg <= Math.max(1, this.pageCount) && guard < 3) {
        const { ok, items } = await this.fetchPage(pg);
        if (!ok) {
          this.loadStatus = "nomore";
          break;
        }
        this.flowList = this.flowList.concat(items);
        if (items.length || pg >= this.pageCount) break;
        pg++;
        guard++;
      }
      this.page = pg;
      this.loadStatus = this.page >= this.pageCount ? "nomore" : "more";
    },
    async bootstrap() {
      this.loading = true;
      try {
        await this.loadSites();
        if (this.site && this.site.key) {
          await this.loadCategories();
          await this.refreshList();
        }
      } finally {
        this.loading = false;
        this.inited = true;
      }
    },

    /* ---------------- 搜索 ---------------- */
    async searchEvent() {
      const kw = (this.search || "").trim();
      if (!kw) return;
      if (!this.site || !this.site.key) {
        this.toast("请先在源管理中导入视频源");
        return;
      }
      this.mask = true;
      this.searchMode = true;
      this.lastQuery = kw;
      this.flowList = [];
      try {
        const res = await http.search(this.site.key, kw);
        const list = Array.isArray(res) ? res.slice(0, 40) : [];
        const details = await Promise.all(
          list.map(async (item) => {
            try {
              const d = await http.detail(this.site.key, item.id);
              return d && d.name ? d : null;
            } catch (e) {
              return null;
            }
          })
        );
        this.flowList = details.filter(Boolean);
      } catch (e) {
        this.toast("搜索失败，请检查视频源");
      } finally {
        this.mask = false;
      }
    },
    async clearSearch() {
      this.search = "";
      this.lastQuery = "";
      this.searchMode = false;
      this.loading = true;
      await this.refreshList();
      this.loading = false;
    },

    openDetail(item) {
      if (!item || item.id === undefined) return;
      uni.navigateTo({
        url: `/pages/detail/detail?site=${encodeURIComponent(
          this.site.key
        )}&id=${encodeURIComponent(item.id)}`,
      });
    },

    /* ---------------- 生命周期 ---------------- */
    onLoad() {
      this.bootstrap();
    },
    onShow() {
      // 从源管理返回时同步启用状态
      if (this.inited) this.syncSites();
    },
    async syncSites() {
      const prevKey = this.site && this.site.key;
      await this.loadSites();
      const key = this.site && this.site.key;
      if (key !== prevKey) {
        await this.loadCategories();
        await this.refreshList();
      }
    },
    async onReachBottom() {
      if (this.searchMode || this.loadingMore || this.loading) return;
      if (this.page >= this.pageCount) {
        this.loadStatus = "nomore";
        return;
      }
      this.loadingMore = true;
      this.loadStatus = "loading";
      let pg = this.page + 1;
      let guard = 0;
      while (pg <= this.pageCount && guard < 5) {
        const { ok, items } = await this.fetchPage(pg);
        if (!ok) {
          this.loadStatus = "nomore";
          break;
        }
        this.flowList = this.flowList.concat(items);
        if (items.length) break;
        pg++;
        guard++;
      }
      this.page = Math.min(pg, this.pageCount);
      this.loadStatus = this.page >= this.pageCount ? "nomore" : "more";
      this.loadingMore = false;
    },
  },
};
</script>

<style lang="scss" scoped>
.home {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));

  /* 品牌 */
  &__brand {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 28rpx 30rpx 6rpx;
  }

  &__brand-main {
    display: flex;
    align-items: flex-end;
  }

  &__brand-cn {
    font-size: 54rpx;
    font-weight: 700;
    letter-spacing: 8rpx;
    color: $cp-text;
    line-height: 1;
  }

  &__brand-en-wrap {
    margin-left: 18rpx;
    padding-bottom: 6rpx;
  }

  &__brand-en {
    font-size: 18rpx;
    letter-spacing: 6rpx;
    color: $cp-gold;
    line-height: 1;
  }

  &__brand-line {
    margin-top: 8rpx;
    height: 2rpx;
    width: 100%;
    background: linear-gradient(90deg, $cp-gold, rgba(232, 180, 79, 0));
  }

  &__brand-actions {
    display: flex;
  }

  &__icon-btn {
    width: 68rpx;
    height: 68rpx;
    border-radius: 50%;
    background: $cp-surface;
    border: 1rpx solid $cp-line;
    display: flex;
    align-items: center;
    justify-content: center;

    & + & {
      margin-left: 16rpx;
    }
  }

  /* 搜索 */
  &__search {
    padding: 26rpx 30rpx 0;
  }

  /* 筛选项 */
  &__chips {
    display: flex;
    align-items: center;
    padding: 22rpx 30rpx 0;
  }

  &__count {
    margin-left: auto;
    font-size: 22rpx;
    color: $cp-text-3;
    letter-spacing: 1rpx;
  }

  /* 搜索提示 */
  &__feed-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28rpx 30rpx 0;
  }

  &__feed-title {
    font-size: 26rpx;
    color: $cp-text-2;
  }

  &__feed-reset {
    font-size: 24rpx;
    color: $cp-gold;
  }

  /* 海报流 */
  &__feed {
    display: flex;
    align-items: flex-start;
    padding: 26rpx 24rpx 0;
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

  /* 状态 */
  &__loading {
    padding: 180rpx 0 120rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__loading-text {
    margin-top: 26rpx;
    font-size: 24rpx;
    color: $cp-text-3;
    letter-spacing: 2rpx;
  }

  &__footer {
    padding: 30rpx 0 16rpx;
    text-align: center;
    font-size: 22rpx;
    color: $cp-text-3;
    letter-spacing: 2rpx;
  }

  &__mask {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 100;
    background: rgba(10, 11, 14, 0.72);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }

  &__mask-text {
    margin-top: 24rpx;
    font-size: 24rpx;
    color: $cp-text-2;
    letter-spacing: 2rpx;
  }
}

/* 搜索框 */
.search-pill {
  height: 90rpx;
  display: flex;
  align-items: center;
  padding: 0 10rpx 0 28rpx;
  background: $cp-surface;
  border: 1rpx solid $cp-line;
  border-radius: 999rpx;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &.is-focus {
    border-color: rgba(232, 180, 79, 0.55);
    box-shadow: 0 0 0 4rpx rgba(232, 180, 79, 0.1);
  }

  &__input {
    flex: 1;
    height: 90rpx;
    margin: 0 16rpx;
    font-size: 28rpx;
    color: $cp-text;
  }

  &__ph {
    color: #6e7280;
  }

  &__clear {
    padding: 0 10rpx;
    display: flex;
    align-items: center;
  }

  &__btn {
    height: 70rpx;
    padding: 0 32rpx;
    border-radius: 999rpx;
    background: linear-gradient(135deg, #f3cd7a 0%, #d9a441 100%);
    color: #241a06;
    font-size: 26rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    letter-spacing: 2rpx;
  }
}

/* 筛选 chip */
.chip {
  height: 60rpx;
  padding: 0 22rpx;
  background: $cp-surface;
  border: 1rpx solid $cp-line;
  border-radius: 999rpx;
  display: flex;
  align-items: center;

  & + & {
    margin-left: 16rpx;
  }

  &__label {
    font-size: 22rpx;
    color: $cp-text-3;
    margin-right: 8rpx;
  }

  &__value {
    max-width: 220rpx;
    font-size: 24rpx;
    color: $cp-text;
    margin-right: 8rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>