<template>
  <el-dialog
    :model-value="visible"
    title="ER模型预览"
    width="85%"
    @update:model-value="$emit('update:visible', $event)"
    @close="handleClose"
  >
    <div class="er-model-preview" v-if="modelData">
      <!-- 基本信息 -->
      <div class="info-section">
        <h5>基本信息</h5>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="模型ID">
            {{ modelData.erId }}
          </el-descriptions-item>
          <el-descriptions-item label="模型名称">
            {{ modelData.erName }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ modelData.updateAt }}
          </el-descriptions-item>
          <el-descriptions-item label="实体数量">
            {{ parsedData?.entities?.length || 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="关系数量">
            {{ parsedData?.relationship?.length || 0 }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 数据库设计表格 -->
      <div class="tables-section" v-if="parsedData">
        <h5>数据库设计表格</h5>
        <el-card shadow="never" class="tables-card">
          <!-- 实体表格 -->
          <div v-if="parsedData.entities && parsedData.entities.length > 0" class="entities-section">
            <h6>实体表设计</h6>
            <div v-for="(entity, entityIndex) in parsedData.entities" :key="entityIndex" class="entity-table">
              <div class="entity-header">
                <h4>{{ entity.name }}</h4>
              </div>
              <el-table :data="entity.attribute" border stripe class="attribute-table">
                <el-table-column label="字段英文名" min-width="200" align="left">
                  <template #default="{ row }">
                    <span>{{ row['字段英文名'] || '未设置' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="字段中文名" min-width="200" align="left">
                  <template #default="{ row }">
                    <span>{{ row['字段中文名'] || '未设置' }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          
          <!-- 关系表格 -->
          <div v-if="parsedData.relationship && parsedData.relationship.length > 0" class="relationships-section">
            <h6>关系表设计</h6>
            <el-table :data="parsedData.relationship" border stripe class="relationship-table">
              <el-table-column label="关系名称" min-width="180" align="left">
                <template #default="{ row }">
                  <span>{{ row.name }}</span>
                </template>
              </el-table-column>
              <el-table-column label="源实体" min-width="150" align="left">
                <template #default="{ row }">
                  <span>{{ row.from }}</span>
                </template>
              </el-table-column>
              <el-table-column label="目标实体" min-width="150" align="left">
                <template #default="{ row }">
                  <span>{{ row.to }}</span>
                </template>
              </el-table-column>
              <el-table-column label="关系类型" min-width="150" align="center">
                <template #default="{ row }">
                  <el-tag :type="getRelationshipTypeColor(row.type)" size="small">
                    {{ getRelationshipTypeText(row.type) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="约束" min-width="200" align="left">
                <template #default="{ row }">
                  <span>{{ row.constraints }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </div>

      <!-- 数据库设计描述 -->
      <div class="content-section" v-if="formattedContent !== '暂无内容'">
        <h5>数据库设计描述</h5>
        <el-card shadow="never" class="content-card">
          <div class="content-text" v-html="formattedContent"></div>
        </el-card>
      </div>

      <!-- JSON数据 -->
      <div class="json-section">
        <h5>JSON数据</h5>
        <el-card shadow="never" class="json-card">
          <pre>{{ JSON.stringify(modelData.erJson, null, 2) }}</pre>
        </el-card>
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
import { ref, computed, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  modelData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible'])

// 解析后的数据
const parsedData = ref(null)

// 监听modelData变化，解析数据
watch(() => props.modelData, (newData) => {
  if (newData && newData.erJson) {
    try {
      // 如果erJson是对象，直接使用；如果是字符串，则解析
      parsedData.value = typeof newData.erJson === 'string' 
        ? JSON.parse(newData.erJson) 
        : newData.erJson
    } catch (error) {
      console.error('JSON解析失败:', error)
      parsedData.value = null
    }
  } else {
    parsedData.value = null
  }
}, { immediate: true, deep: true })

// 格式化内容
const formattedContent = computed(() => {
  if (!props.modelData?.content) {
    return '暂无内容'
  }
  
  // 简单的格式化处理
  let formatted = props.modelData.content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
  
  return formatted
})

// 获取关系类型颜色
const getRelationshipTypeColor = (type) => {
  const colorMap = {
    '1:1': 'success',
    '1:N': 'primary',
    'N:1': 'warning',
    'M:N': 'danger',
    'one-to-one': 'success',
    'one-to-many': 'primary',
    'many-to-one': 'warning',
    'many-to-many': 'danger'
  }
  return colorMap[type] || 'info'
}

// 获取关系类型文本
const getRelationshipTypeText = (type) => {
  const textMap = {
    '1:1': '一对一',
    '1:N': '一对多',
    'N:1': '多对一',
    'M:N': '多对多',
    'one-to-one': '一对一',
    'one-to-many': '一对多',
    'many-to-one': '多对一',
    'many-to-many': '多对多'
  }
  return textMap[type] || type
}

// 关闭对话框
const handleClose = () => {
  emit('update:visible', false)
}
</script>

<style scoped lang="scss">
.er-model-preview {
  .info-section,
  .tables-section,
  .content-section,
  .json-section {
    margin-bottom: 24px;
    
    h5 {
      margin: 0 0 16px 0;
      color: #303133;
      font-size: 16px;
      font-weight: 600;
    }
  }
  
  .tables-card {
    .entities-section,
    .relationships-section {
      margin-bottom: 24px;
      
      h6 {
        margin: 0 0 16px 0;
        color: #606266;
        font-size: 14px;
        font-weight: 600;
      }
    }
    
    .entity-table {
      margin-bottom: 20px;
      
      .entity-header {
        margin-bottom: 12px;
        
        h4 {
          margin: 0;
          color: #409eff;
          font-size: 16px;
          font-weight: 600;
        }
      }
      
      .attribute-table {
        margin-bottom: 16px;
      }
    }
  }
  
  .content-card {
    .content-text {
      line-height: 1.6;
      color: #606266;
      
      strong {
        font-weight: 600;
      }
      
      em {
        font-style: italic;
      }
    }
  }
  
  .json-card {
    pre {
      white-space: pre-wrap;
      word-wrap: break-word;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      line-height: 1.4;
      margin: 0;
      color: #606266;
      max-height: 300px;
      overflow-y: auto;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>


