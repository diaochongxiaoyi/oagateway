<template>
  <div :id="id" ref="contentDiv" v-loading="loading"></div>
</template>
<script>
import { getPageScale } from '@/utils/ofd/ofd'
export default {
  name: 'Ofd',
  props: {
    id: {
      type: String,
      default: ''
    },
    div: {
      type: HTMLDivElement,
      default: () => {
        return null
      }
    }
  },
  data() {
    // 这里存放数据
    return {
      loading: false
    }
  },
  watch: {
    div: {
      handler(val) {
        debugger
        if (val) {
          this.displayOfdDiv(val)
        }
      },
      deep: true
    }
  },
  mounted() {
    this.displayOfdDiv(this.div)
  },
  methods: {
    displayOfdDiv(div) {
      this.vLoading = true
      this.scale = getPageScale()
      const contentDiv = document.getElementById(this.id)
      debugger
      console.log(contentDiv)
      contentDiv.innerHTML = ''
      contentDiv.appendChild(div)
      this.vLoading = false
    }
  }
}
</script>
