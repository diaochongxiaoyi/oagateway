<template>
  <img v-if="captchaImage" :src="captchaImage" style="height: 28px; width: 100%; cursor: pointer" @click="getCaptcha" />
  <el-button v-else type="text" icon="el-icon-refresh" style="width: 100%" @click="getCaptcha">刷新</el-button>
</template>

<script>
import { loginCaptcha } from '../apis'
export default {
  name: 'CaptchaCode',
  data() {
    return {
      captchaImage: ''
    }
  },
  created() {
    this.getCaptcha()
  },
  methods: {
    getCaptcha() {
      loginCaptcha().then(res => {
        this.captchaImage = 'data:image/png;base64,' + res.result.jpegString
        this.$emit('change', res.result.cookie)
      })
    },
    refresh() {
      this.getCaptcha()
    }
  }
}
</script>

<style></style>
