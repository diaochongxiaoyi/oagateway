<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-02 15:16:29
-->
<template>
  <div class="db-design-wrap">
    <div class="basic-component-button">
      <el-button
        :type="config.customize.type"
        :round="config.customize.isRound"
        :plain="config.customize.isPlain"
        :loading="config.customize.isLoading"
        :style="{
          backgroundColor: config.customize.type ? null : config.customize.backgroundColor,
          backgroundImage: config.customize.bgImgList.length > 0 ? `url(${config.customize.bgImgList[0].filePath})` : 'none',
          backgroundSize: config.customize.imgShowStyle == '1' ? `100% 100%` : 'auto auto',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: config.customize.bgImgPosition,
          borderColor: config.customize.borderStyle.borderColor,
          borderWidth: config.customize.borderStyle.borderWidth + 'px',
          borderStyle: config.customize.borderStyle.borderStyle,
          borderTopLeftRadius: config.customize.borderStyle.borderRadiusLT + 'px !important',
          borderTopRightRadius: config.customize.borderStyle.borderRadiusRT + 'px !important',
          borderBottomRightRadius: config.customize.borderStyle.borderRadiusRB + 'px !important',
          borderBottomLeftRadius: config.customize.borderStyle.borderRadiusLB + 'px !important',
          width: config.customize.buttonHeightStyle == '1' ? '80%' : config.customize.width + 'px',
          height: config.customize.buttonHeightStyle == '1' ? '70%' : config.customize.height + 'px'
        }"
        :icon="config.customize.icon.position === 'left' ? config.customize.icon.name : ''"
        @click="handleClick"
      >
        <span :style="{ color: config.customize.type ? null : config.customize.fontColor, fontSize: config.customize.fontSize + 'px' }">
          {{ config.customize.buttonTitle }}
          <i v-if="config.customize.icon.position === 'right' && config.customize.icon.name" :class="config.customize.icon.name" />
        </span>
      </el-button>
    </div>
  </div>
</template>

<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import { mapState } from 'vuex'
export default {
  name: 'basic-component-button',
  mixins: [commonMixins, linkageMixins],
  props: {
    // 卡片的属性
    config: {
      type: Object,
      default: () => ({})
    },
    predefineThemeColors: {
      type: Array,
      default: () => {
        return ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32']
      }
    }
  },
  computed: {
    ...mapState({
      chartList: state => state.dashboard.pageInfo.chartList
    })
  },
  mounted() {
    this.chartInit()
  },
  methods: {
    handleClick() {
      const bindComponentData = {}
      this.chartList.forEach(chart => {
        this.config.dataSource.dimensionFieldList.forEach(code => {
          if (chart.code === code) {
            bindComponentData[chart.code] = chart.customize.value
          }
        })
      })
      this.linkage(bindComponentData)
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.basic-component-button {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  .el-button {
    width: 80%;
    height: 70%;
  }
}
</style>
