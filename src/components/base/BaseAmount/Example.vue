<template>
  <div class="home">
    <base-amount v-model.trim="value" :unit="unit" :placeholder="placeholder" text-mode />
    <base-amount v-model.trim="value" :unit="unit" :placeholder="placeholder" />
  </div>
  <!-- :cell-style="cellStyleFunction" -->
</template>

<script>
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'

export default {
  name: 'Example',
  components: {
    BaseAmount
  },
  data() {
    return {
      value: 360000,
      unit: '吨',
      placeholder: '请输入金额'
    }
  },
  watch: {
    value: {
      handler(val) {
        // console.log('value changed', val)
      }
    }
  },
  methods: {}
}
</script>
<style lang="scss"></style>
