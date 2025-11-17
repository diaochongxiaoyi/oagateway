<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-31 10:19:43
-->

<template>
  <questionnaire-manage :new-ques="true"></questionnaire-manage>
</template>
<config>
{
"title": "设计问卷"
}
</config>
<script>
import questionnaireManage from './questionnaireManage.vue'
export default {
  name: 'new-questionnaire',
  components: {
    questionnaireManage
  }
}
</script>

<style scoped></style>
