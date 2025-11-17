<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-21 08:39:01
-->
<template>
  <el-carousel :interval="4000" type="card" height="200px" :autoplay="true" :loop="true" style="margin: 20px">
    <el-carousel-item v-for="(item, index) in books" :key="index">
      <div class="book-cover">
        <img :src="item.pictureJson" class="img" :alt="item.journalName" style="width: 135px; height: 180px" @click="openFile(item)" />
      </div>
    </el-carousel-item>
  </el-carousel>
</template>

<script>
import API from './api.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import bus from './bus.js'
export default {
  name: 'index',
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      books: []
    }
  },
  watch: {
    books: {
      handler(val) {
        if (val) {
          this.setImageUrl(val)
        }
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    this.loadData()
    bus.$on('refresh', () => {
      this.loadData()
    })
  },
  methods: {
    loadData() {
      console.log('id= ', JSON.parse(localStorage.getItem('pageInfo')))
      const params = {
        pageNum: 1,
        pageSize: 10000,
        journalId: this.config?.customize.id

        // portalPageId: JSON.parse(localStorage.getItem('pageInfo')).id,
        // portalPageCode: JSON.parse(localStorage.getItem('pageInfo')).code
      }
      trRequestGet(API.pageQuery, params).then(res => {
        const data = res.result?.rows ?? []
        if (data.length > 1) {
          data.sort((a, b) => {
            return a.sequenceNumber - b.sequenceNumber
          })
        }
        // 根据 sequenceNumber 排序

        this.books = data
        for (let i = 0; i < this.books.length; i++) {
          this.books[i].pictureJson = this.books[i].pictureJson || require('@/assets/images/defaultIcon.png')
        }
      })
    },
    openFile(item) {
      if (item.openingMethod === '_self') {
        if (item.journalType === 'HTML') {
          window.open(item.html, '_self')
        } else if (item.journalType === 'pdf') {
          const url = JSON.parse(item.fileJson)
          const filePath = url[0].filePath
          window.open(filePath, '_self')
        }
      } else {
        if (item.journalType === 'HTML') {
          window.open(item.html, '_blank')
        } else if (item.journalType === 'pdf') {
          const url = JSON.parse(item.fileJson)
          const filePath = url[0].filePath
          window.open(filePath, '_blank')
        }
      }
    }
  }
}
</script>

<style scoped>
.el-carousel__item {
  margin-left: 10%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.book-cover {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.book-cover img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.el-carousel__item--card {
  width: 30%;
}
</style>
