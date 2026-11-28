import ajax from 'uni-ajax'
import parser from 'fast-xml-parser'
import db from './database'

const toArray = (val) => {
  if (!val) return []
  return Array.isArray(val) ? val : [val]
}

const http = {
  xmlConfig: {
    trimValues: true,
    textNodeName: '_t',
    ignoreAttributes: false,
    attributeNamePrefix: '_',
    parseAttributeValue: true
  },
  // 获取视频源详情
  async getSite (key) {
    const site = await db.get('site', key)
    if (site.flag) {
      return site.data
    }
    return false
  },
  // 获取视频源的分类
  async class (key) {
    const site = await this.getSite(key)
    if (!site) return []
    try {
      const res = await ajax.post(site.api)
      const json = parser.parse(res.data, this.xmlConfig)
      const arr = []
      if (json && json.rss && json.rss.class) {
        for (const i of toArray(json.rss.class.ty)) {
          arr.push({
            tid: i._id,
            name: i._t
          })
        }
      }
      return arr
    } catch (err) {
      return err
    }
  },
  // 获取视频资源
  async list (key, pg = 1, t) {
    const site = await this.getSite(key)
    if (!site) return []
    const url = `${site.api}?ac=videolist${t ? '&t=' + t: ''}&pg=${pg}`
    try {
      const res = await ajax.post(url)
      const json = parser.parse(res.data, this.xmlConfig)
      if (json && json.rss && json.rss.list && json.rss.list.video) {
        return toArray(json.rss.list.video)
      }
      return []
    } catch (err) {
      return err
    }
  },
  // 获取总资源数, 以及页数
  async page (key, t) {
    const site = await this.getSite(key)
    if (!site) return null
    const url = `${site.api}?ac=videolist${t ? '&t=' + t: ''}`
    try {
      const res = await ajax.post(url)
      const json = parser.parse(res.data, this.xmlConfig)
      if (!json || !json.rss || !json.rss.list) return null
      const list = json.rss.list
      return {
        page: list._page,
        pagecount: list._pagecount,
        pagesize: list._pagesize,
        recordcount: list._recordcount
      }
    } catch (err) {
      return err
    }
  },
  // 搜索资源
  async search (key, wd) {
    const site = await this.getSite(key)
    if (!site) return []
    wd = encodeURI(wd)
    const url = `${site.api}?wd=${wd}`
    try {
      const res = await ajax.post(url, { timeout: 30000 })
      const json = parser.parse(res.data, this.xmlConfig)
      if (json && json.rss && json.rss.list && json.rss.list.video) {
        return toArray(json.rss.list.video)
      }
      return []
    } catch (err) {
      return err
    }
  },
  // 获取资源详情
  async detail (key, id) {
    const site = await this.getSite(key)
    if (!site) return null
    const url = `${site.api}?ac=videolist&ids=${id}`
    try {
      const res = await ajax.post(url)
      const json = parser.parse(res.data, this.xmlConfig)
      if (!json || !json.rss || !json.rss.list || !json.rss.list.video) {
        return null
      }
      const videoList = toArray(json.rss.list.video)[0]
      if (!videoList) return null
      let m3u8List = []
      const dd = videoList.dl && videoList.dl.dd
      const dds = toArray(dd)
      if (dds.length) {
        // 优先取 m3u8 线路，否则取第一条线路
        const m3u8 = dds.find(i => i && String(i._flag || '').indexOf('m3u8') >= 0)
        const target = m3u8 || dds[0]
        if (target) {
          m3u8List = String(target._t || '').split('#')
        }
      }
      videoList.m3u8List = m3u8List
      return videoList
    } catch (err) {
      return err
    }
  },
  // 通过 json url 导入视频源
  async site (jsonUrl) {
    try {
      const res = await ajax.get(jsonUrl)
      return res.data
    } catch (err) {
      return err
    }
  }
}

export default http