<template>
  <div class="production-timeline">
    <!-- 时间线项1 -->
    <el-timeline>
      <el-timeline-item v-for="item in data" :key="item.id" :timestamp="item.createTime" placement="top" type="primary">
        <!-- 状态标签栏 -->
        <div class="timeline-header">
          <el-tag type="warning">执行中：当前进展{{ item.completRate }}%</el-tag>
          <el-tag type="info">{{ item.userName }}</el-tag>
        </div>

        <!-- 内容区域 -->
        <div class="timeline-content">
          <p>{{ item.explains }}</p>

          <!-- 附件 -->

          <div v-if="item.fileAttachList" class="attachment">
            <accessory-upload v-model="item.fileAttachList" title="" :show-upload="false"></accessory-upload>
          </div>

          <!-- 领导批示区域 -->
          <!--          <div class="approval-box">-->
          <!--            <h4>责任单位领导批示</h4>-->
          <!--            <div class="approval-info">-->
          <!--              <span>2025-07-15 10:11:11</span>-->
          <!--              <span>张xx</span>-->
          <!--              <span>同意</span>-->
          <!--            </div>-->
          <!--            <div class="attachment">-->
          <!--              <el-button type="text" icon="el-icon-picture">领导审批图片.jpg</el-button>-->
          <!--              <el-button type="text" size="small">下载</el-button>-->
          <!--            </div>-->
          <!--          </div>-->
        </div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
import AccessoryUpload from '@/components/AccessoryUpload'

export default {
  name: 'ProductionTimeline',
  components: { AccessoryUpload },
  props: {
    data: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {}
  },
  methods: {}
}
</script>

<style scoped>
.production-timeline {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.timeline-header {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.timeline-content p {
  line-height: 1.8;
  margin-bottom: 10px;
}

.attachment {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 15px 0;
}

.approval-box {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 15px;
  margin-top: 20px;
}

.approval-box h4 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: 600;
}

.approval-info {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
  color: #606266;
}
</style>
