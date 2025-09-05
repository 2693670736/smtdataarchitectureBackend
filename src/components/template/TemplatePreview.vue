<template>
  <el-dialog
    :model-value="visible"
    title="模板预览"
    width="700px"
    @update:model-value="$emit('update:visible', $event)"
    @close="handleClose"
  >
    <div class="template-preview" v-loading="loading">
      <div class="preview-section">
        <h4>模板信息</h4>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="模板ID">{{ templateData.template_id }}</el-descriptions-item>
          <el-descriptions-item label="模板名称">{{ templateData.template_name }}</el-descriptions-item>
          <el-descriptions-item label="发布人">{{ templateData.publisher }}</el-descriptions-item>
          <el-descriptions-item label="发布时间">{{ templateData.published_at }}</el-descriptions-item>
          <el-descriptions-item label="模板描述" :span="2">{{ templateData.context }}</el-descriptions-item>
        </el-descriptions>
      </div>
      
      <div class="preview-section">
        <h4>原始文本</h4>
        <el-card shadow="never" class="text-card">
          <pre>{{ templateData.json_text?.raw_text || '暂无内容' }}</pre>
        </el-card>
      </div>
      
      <div class="preview-section">
        <h4>变量定义</h4>
        <el-table
          :data="templateData.json_text?.variables || []"
          border
          stripe
          style="width: 100%"
        >
          <el-table-column prop="name" label="变量名" width="150" />
          <el-table-column prop="desc" label="变量描述" />
        </el-table>
      </div>
      
      
    </div>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  templateData: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:visible'])

const loading = ref(false)

// 监听visible变化，设置模板数据
watch(() => props.visible, (newVal) => {
  if (newVal && props.templateData) {
    console.log('TemplatePreview: 接收到的模板数据:', props.templateData)
  }
})

// 关闭对话框
const handleClose = () => {
  emit('update:visible', false)
}
</script>

<style scoped lang="scss">
.template-preview {
  .preview-section {
    margin-bottom: 24px;
    
    h4 {
      margin: 0 0 12px 0;
      color: #303133;
      font-size: 16px;
      font-weight: 600;
    }
    
    .text-card {
      pre {
        white-space: pre-wrap;
        word-wrap: break-word;
        font-family: 'Courier New', monospace;
        font-size: 14px;
        line-height: 1.5;
        margin: 0;
        color: #606266;
      }
    }
    
    
  }
}
</style>
