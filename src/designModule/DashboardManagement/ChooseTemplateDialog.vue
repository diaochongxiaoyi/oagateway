<template>
  <el-dialog
    :title="hasCreate ? '新建' : '模板'"
    :visible.sync="dialogVisible"
    :append-to-body="true"
    width="50%"
    class="db-dialog-wrap db-el-dialog"
    :before-close="handleClose"
    :close-on-click-modal="false"
  >
    <template-list
      ref="templateList"
      :has-create="hasCreate"
      :page-info="pageInfo"
      :loading="loading"
      @addNew="addNew"
      @useIt="useIt"
      @replaceItByTemplate="replaceItByTemplate"
    />
  </el-dialog>
</template>

<script>
import TemplateList from '@/designModule/TemplateList'
export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'choose-templist-dialog',
  components: {
    TemplateList
  },
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    hasCreate: {
      type: Boolean,
      default: false
    },
    pageInfo: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: false,
      parentNode: null,
      type: null
    }
  },
  mounted() {},
  methods: {
    init(parentNode, type) {
      this.parentNode = parentNode
      this.type = type
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.templateList.getTemplateList(type)
      })
    },
    handleClose() {
      this.dialogVisible = false
    },
    addNew() {
      this.$emit('addNew', this.parentNode, this.type)
    },
    useIt(id) {
      this.$emit('useIt', id, this.parentNode, this.type)
    },
    replaceItByTemplate(config) {
      this.$emit('replaceItByTemplate', config)
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped></style>
