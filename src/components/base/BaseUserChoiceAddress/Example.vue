<template>
  <div>
    <position-single-choice v-model="testData" multiple />
  </div>
</template>

<script>
import PositionSingleChoice from './BaseUserChoiceAddress.vue'

export default {
  name: 'Example',
  components: {
    PositionSingleChoice
  },
  props: {},
  data() {
    return {
      testData: [50, 51]
    }
  },
  computed: {},
  watch: {
    testData: {
      handler(val) {
        console.log('testData', val)
      }
    }
  },
  methods: {}
}
</script>

<style lang="scss" scoped></style>
