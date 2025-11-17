<template>
  <div>
    <position-single-choice v-model="testData" multiple />
  </div>
</template>

<script>
import PositionSingleChoice from './BaseOrganizationChoice.vue'

export default {
  name: 'Example',
  components: {
    PositionSingleChoice
  },
  props: {},
  data() {
    return {
      testData: [2]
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
