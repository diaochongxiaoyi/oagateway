<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:09:25
-->
<template>
  <div class="db-design-wrap">
    <div class="bottomLand" :style="baseBottomCss">
      <div class="BaseInfo">
        <el-row>
          <el-col v-for="item in activeBaseInfoList" :key="item.name"> {{ item.name + ' ' + item.value }} </el-col>
          <!-- <el-col>
            <span>版权所有:江西铜业集团有限公司</span>
          </el-col>
          <el-col>Copyright2007 All Rights Reserved</el-col>
          <el-col>赣公网安备36068102000012</el-col>
          <el-col>赣ICP备05000788</el-col>
          <el-col>工商注册号3600001126406(1-1)</el-col>
          <el-col>中国 江西省贵溪市冶金大道</el-col>
          <el-col>电话:0701-3777070</el-col>
          <el-col>Email:jxcc@jxcc.com</el-col> -->
        </el-row>
      </div>
    </div>
  </div>
</template>
<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import dayjs from 'dayjs'
// import { config } from 'vue/types/umd'
export default {
  name: 'index',
  mixins: [paramsMixins, commonMixins, linkageMixins],
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      menuList: []
    }
  },
  computed: {
    activeBaseInfoList: function () {
      return this.config.customize.baseInfoList.filter(item => {
        return item.value && item.value.length > 0
      })
    },
    baseBottomCss() {
      return {
        '--color': this.config.customize.fontColor,
        '--bgc': this.config.customize.backgroundColor,
        '--font-size': this.config.customize.fontSize + 'px',
        '--font-weight': this.config.customize.fontWeight,
        '--height': this.config.customize.height + 'px',
        '--font-family': this.config.customize.fontFamily
      }
    }
  },
  watch: {},
  created() {},
  mounted() {
    // this.getInfoById(this.config.navId)
  },
  methods: {
    getInfoById(id) {
      this.$commonGet('navigation', 'getInfoById', { id }).then(res => {
        if (res.code === 200) {
          if (res.result.menuList) {
            this.menuList = res.result.menuList
            console.log('this.menuList', this.menuList)
          }
        }
      })
    },
    // formatTime(date) {
    //   return dayjs(date).format('YYYY-MM-DD')
    // },
    // handleJumpView(item) {
    //   // window.open(item.url, '_self')
    //   if ((item.url ?? '') !== '') {
    //     window.open(item.url)
    //   } else {
    //     this.$message.error('跳转路径未配置，无法跳转')
    //   }
    // },
    dataFormatting(config, data) {
      //   const content = data.result.content
      console.log('config', config)
      console.log('data', data)
      return config
    }
  }
}
</script>
<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.bottomLand {
  background-color: var(--bgc);
  color: var(--color);
  width: 100%;
  height: 100%;
  position: absolute;
  //   bottom: 0;

  .BaseInfo {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100%;
    .el-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-content: center;
      gap: 20px;
      height: var(--height);
      padding: 30px 20px;
      font-family: var(--font-family), sans-serif;
      .el-col {
        flex: 1;
        height: 25px;
        line-height: 25px;
        white-space: nowrap;
        text-align: center;
        font-size: var(--font-size);
        font-weight: var(--font-weight);
      }
    }
  }
}
</style>
