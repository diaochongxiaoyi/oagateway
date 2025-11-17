<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-18 10:51:04
-->
<script>
import fieldItemMixins from './field-item-mixins'
import pc from './pc.vue'
import mobile from './mobile.vue'
export default {
  // eslint-disable-next-line vue/component-definition-name-casing
  name: 'index',
  components: { pc, mobile },
  mixins: [fieldItemMixins],
  render(h) {
    if (this._isLayout(this.schema)) {
      const LayoutComponent = this._findComponent(this.schema, this.platform)
      return <LayoutComponent schema={this.schema} key={this.schema.id}></LayoutComponent>
    } else {
      if (this.isHideField) {
        return ''
      }
      if (this.platform == 'PC') {
        return <pc schema={this.schema} />
      } else {
        return <mobile schema={this.schema} />
      }
    }
  }
}
</script>

<style></style>
