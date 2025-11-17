<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-07-17 15:59:23
-->
<template>
  <base-survey :id="$route.query.id" type="edit"></base-survey>
</template>
<config>
{
"title": "设计问卷"
}
</config>
<script>
import BaseSurvey from '../setQuestionnaire.vue'
export default {
  name: 'edit-survey',
  components: {
    BaseSurvey
  }
}
</script>

<style scoped></style>
