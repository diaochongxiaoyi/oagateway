<template>
  <el-button v-bind="$attrs" :disabled="isStart" style="width: 100%" v-on="$listeners"> {{ buttonText }} </el-button>
</template>

<script>
export default {
  name: 'CountButton',
  props: {
    count: {
      type: Number,
      default: 120
    },
    startText: {
      type: String,
      default: '发送验证码'
    }
  },
  data() {
    return {
      timerId: null,
      isStart: false,
      currentCount: 0
    }
  },
  computed: {
    buttonText() {
      if (this.isStart) {
        return this.currentCount + 's'
      } else {
        return this.startText
      }
    }
  },
  beforeDestroy() {
    this.stop()
  },
  methods: {
    start() {
      if (this.isStart || !!this.timerId) {
        return
      }
      this.isStart = true
      this.timerId = setInterval(() => {
        if (this.currentCount === 1) {
          this.stop()
          this.currentCount = this.count
        } else {
          this.currentCount -= 1
        }
      }, 1000)
    },
    reset() {
      this.currentCount = this.count
      this.stop()
    },

    restart() {
      this.reset()
      this.start()
    },
    stop() {
      this.isStart = false
      this.clear()
      this.timerId = null
    },
    clear() {
      this.timerId && window.clearInterval(this.timerId)
    }
  }
}
</script>

<style></style>
