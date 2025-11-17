<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2022-12-28 16:53:44
-->
<template>
  <div class="uploader-list">
    <slot :file-list="fileList">
      <ul>
        <li v-for="file in fileList" :key="file.id">
          <uploader-file :file="file" :list="true" />
        </li>
      </ul>
    </slot>
  </div>
</template>

<script>
import { uploaderMixin } from './mixins'
import UploaderFile from './file.vue'

const COMPONENT_NAME = 'uploader-list'

export default {
  name: COMPONENT_NAME,
  components: {
    UploaderFile
  },
  mixins: [uploaderMixin],
  computed: {
    fileList() {
      return this.uploader.fileList
    }
  }
}
</script>

<style>
.uploader-list {
  position: relative;
  width: 600px;
}
.uploader-list > ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.uploader-list li {
  margin-top: 5px;
  margin-left: 5px;
}
</style>
