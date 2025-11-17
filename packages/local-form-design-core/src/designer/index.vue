<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-01-22 09:03:11
-->
<!--
 * @Descripttion: 表单设计器主容器
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-13 13:48:16
-->
<template>
  <div class="fd-main">
    <div class="fd-main__container">
      <left-panel />
      <mid-panel />
      <right-panel />
    </div>
    <preview-dialog ref="preview-dialog" />
  </div>
</template>

<script>
// import DesignHeader from './components/DesignHeader.vue'
import PreviewDialog from './components/PreviewDialog.vue'
import LeftPanel from './components/left/LeftPanel.vue'
import RightPanel from './components/right/RightPanel.vue'
import MidPanel from './components/mid/MidPanel.vue'
import { cloneDeep, uuid } from '../../../tr-utils'
import { revoke } from '../utils/revoke'
import { getMatchedById, parseSchemasColumns, resetFields, validateSchema } from '../utils/common'
const defaultSchemas = [
  {
    type: 'page',
    id: 'root',
    label: '页面',
    children: [],
    componentProps: {
      labelWidth: '100px',
      labelPosition: 'top',
      style: {
        padding: '16px',
        background: '#ffffff'
      }
    }
  }
]
export default {
  name: 'index',
  components: {
    // DesignHeader,
    LeftPanel,
    RightPanel,
    MidPanel,
    PreviewDialog
  },
  provide() {
    return {
      pageSchema: this.pageSchema,
      designer: {
        setCheckedNode: this.setCheckedNode,
        setHoverNode: this.setHoverNode,
        setDisableHover: this.setDisableHover,
        switchPlatform: this.switchPlatform,
        reset: this.reset,
        state: this.state
      }
    }
  },
  props: {
    // 系统字段
    systemSchemas: {
      type: Array,
      default: () => []
    },
    // 组件权限
    componentPermissions: {
      type: Array,
      default: () => []
    },
    // 数据源
    hasDataSource: {
      type: Boolean,
      default: false
    },
    // 数据源的表集合
    dataTables: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      state: {
        checkedNode: null,
        hoverNode: null,
        disableHover: false,
        errorNodeIds: [],
        // 选中节点路径集合
        matched: [],
        // PC || H5
        platform: 'PC',
        // 编辑模式
        mode: 'designer',
        // 是否有数据源
        hasDataSource: false,
        // 数据表
        dataTables: [],
        // 组件权限集合
        componentPermissions: [],
        // 系统字段集合
        systemSchemas: [],
        // 表单字段
        formData: {}
      },
      pageSchema: {
        schemas: [],
        extendData: {}
      }
    }
  },
  watch: {
    systemSchemas: {
      handler(nVal, oVal) {
        this.state.systemSchemas = nVal
      },
      immediate: true
    },
    componentPermissions: {
      handler(nVal, oVal) {
        this.state.componentPermissions = nVal
      },
      immediate: true
    },
    // 是否有数据源
    hasDataSource: {
      handler(nVal, oVal) {
        this.state.hasDataSource = nVal
        resetFields(this.pageSchema.schemas[0].children, nVal)
      }
    },
    // 数据源数据数据表
    dataTables: {
      handler(nVal, oVal) {
        this.state.dataTables = nVal
        resetFields(this.pageSchema.schemas[0].children, this.hasDataSource)
      }
    }
  },
  created() {
    this.init()
  },
  methods: {
    // 初始化
    init() {
      this.pageSchema.schemas = cloneDeep(defaultSchemas)
      revoke.push(this.pageSchema.schemas, '初始化撤销功能')
    },
    // 设置选中节点
    setCheckedNode(schema) {
      // 校验前一个节点是否完成必填输入
      const preSchema = this.state.checkedNode
      if (preSchema) {
        if (validateSchema(preSchema, this.state.hasDataSource)) {
          this.removeErrorNode(preSchema.id)
        } else {
          this.addErrorNode(preSchema.id)
        }
      }
      this.state.checkedNode = schema
      // this.state.matched = getMatchedById(this.pageSchema.schemas, schema.id)
    },
    // 设置悬停节点
    setHoverNode(schema) {
      if (!schema || this.state.disableHover) {
        this.state.hoverNode = null
        return false
      }
      if (schema?.id === this.state.hoverNode?.id) {
        return false
      }
      this.state.hoverNode = schema
    },
    // 设置错误提示节点
    addErrorNode(id) {
      if (!this.state.errorNodeIds.includes(id)) {
        this.state.errorNodeIds.push(id)
      }
    },
    // 移除错误提示节点
    removeErrorNode(id) {
      this.state.errorNodeIds = this.state.errorNodeIds.filter(it => it != id)
    },
    // 开启/关闭 节点的Hover展示
    setDisableHover(disableHover = false) {
      this.state.disableHover = disableHover
    },
    switchPlatform(platform) {
      if (this.state.platform === platform) {
        return
      }
      this.state.platform = platform
    },
    /**
     * 接受一个PageSchema对象作为参数。根据传入的schemas和script属性，更新页面对应的数据
     */
    setData(pageSchema) {
      this.$nextTick(() => {
        this.pageSchema.schemas = pageSchema.schemas
      })
    },
    /**
     * 设置初始化表单schemas 主要是解决表单创建时，需要初始化默认展示在设计器中
     */
    setInitData(schemas) {
      if (!schemas.length) {
        this.pageSchema.schemas[0].children = []
      } else {
        this.pageSchema.schemas[0].children = cloneDeep(schemas)
      }
    },
    /**
     * 返回当前页面数据的 PageSchema 对象，包含页面当前的 schemas 和 script 数据。
     */
    getData() {
      return this.pageSchema
    },

    setExtendData(data) {
      this.pageSchema.extendData = data
    },
    /**
     * 重置页面数据为默认数据。
     */
    reset() {
      this.pageSchema.schemas = cloneDeep(defaultSchemas)
      this.state.errorNodeIds = []
      // 更新 script.value
      // this.pageSchema.script = defaultScript
      // 选中根节点
      this.setCheckedNode(null)
      revoke.push(this.pageSchema.schemas, '重置操作')
    },
    /**
     * 保存方法 外部调用
     */
    save() {
      console.log(parseSchemasColumns, 12)
      const { columns, errors } = parseSchemasColumns(this.pageSchema.schemas[0].children, this.state.hasDataSource)
      if (errors.length) {
        this.$message.warning('表单组件字段存在必填字段未填写')
        this.state.errorNodeIds = errors
        throw new Error(`表单设计校验未通过`)
      } else {
        //TODO:每个表单默认增加邮件组件
        const params = { pageSchema: this.pageSchema, columns: columns }
        const fieldCodeId = `f${uuid(8, '0123456789abcdefghijklmnopqrstuvwxyz')}`
        // this.addEmailCompInSchema(params.pageSchema.schemas[0].children, fieldCodeId)
        // this.addEmailCompInColumns(params.columns, fieldCodeId)
        return params
      }
    },
    addEmailCompInSchema(schemas, fieldCodeId) {
      const addFlag = schemas.every(it => it.type !== 'associated-info')
      if (addFlag) {
        schemas.push({
          // 组件id
          id: fieldCodeId,
          // 组件名称
          name: '关联信息',
          // 字段编码 emailId
          fieldCode: fieldCodeId,
          // 字段名称
          fieldName: '关联信息',
          // 组件类型
          type: 'associated-info',
          // 是否需要入库
          insertDB: true,
          // 组件分类
          category: 'ADVANCED',
          // 组件对应icon
          icon: 'el-icon-edit',
          // 标签宽度
          labelWidth: null,
          // 隐藏标签
          labelHidden: false,
          // 标签字体颜色
          labelColor: '#333333',
          // 标签字体大小
          labelFontSize: '14px',
          // 标签字体粗细
          labelFontWeight: 500,
          // 有数据源的表名
          tableCode: null,
          // 是否在设计器中显示
          isShowDesigner: false,
          // 组件props
          componentProps: {
            // 提示语
            placeholder: '请输入',
            // 最大长度
            maxlength: 256,
            // 是否只读
            readonly: false,
            // 是否必填
            required: false
          },
          // 表单校验规则
          rules: []
        })
      }
    },
    addEmailCompInColumns(columns, fieldCode) {
      const emailColumn = {
        fieldCode,
        fieldName: '关联信息',
        maxLength: 256,
        readonly: false,
        require: false,
        type: 'associated-info',
        valueFormat: null,
        tableCode: null
      }
      const addFlag = columns.every(it => it.type !== 'associated-info')
      if (addFlag) {
        columns.push(emailColumn)
      }
    },
    preview() {
      // TODO: 预览的时候不要展示关联信息组件
      const clonedSchema = cloneDeep(this.pageSchema)
      clonedSchema.schemas[0].children = clonedSchema.schemas[0].children.filter(i => i.type !== 'associated-info')
      this.$refs['preview-dialog'].show(clonedSchema)
    }
  }
}
</script>

<style lang="scss">
.fd-main {
  user-select: none;
  display: flex;
  flex-direction: column;
  color: #333;
  min-width: 900px;
  width: 100%;
  height: 100%;
  cursor: default;

  .fd-main__container {
    display: flex;
    flex: 1;
    height: calc(100%);
    max-height: calc(100%);
    // border-bottom: 1px solid #eaeaea;
  }

  // 拖拽handle标识
  .fd-handle {
    cursor: move;
  }

  .moveing {
    content: '';
    font-size: 0;
    height: 1px;
    box-sizing: border-box;
    background: #4285f4;
    border: 1px solid #4285f4;
    outline-width: 0;
    padding: 0;
    overflow: hidden;
  }

  div,
  aside {
    &::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: #0000002d;
      border-radius: 6px;
      -webkit-box-shadow: none;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }
  }
}
</style>
