<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-19 13:11:20
-->
<template>
  <div class="db-design-wrap">
    <!-- :border="this.config.customize.border" -->
    <div class="iframe-wrap">
      <iframe
        width="500"
        height="130"
        frameborder="0"
        scrolling="no"
        hspace="0"
        src="https://i.tianqi.com/?c=code&a=getcode&id=48&num=4&icon=1"
      ></iframe>
    </div>
  </div>
</template>
<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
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
      pulickPath: process.env.BASE_URL
    }
  },
  computed: {},
  watch: {},
  created() {},
  mounted() {},
  methods: {}
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.db-design-wrap {
  .iframe-wrap {
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}
</style>
