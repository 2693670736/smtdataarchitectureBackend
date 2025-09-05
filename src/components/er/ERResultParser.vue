<template>
  <div class="er-result-parser">
    <el-card class="parser-card" shadow="never">
      <template #header>
        <div class="card-header">
          <h4>ER模型解析结果</h4>
          <div class="header-actions">
            <el-button @click="handlePreview" size="small">
              <el-icon><View /></el-icon>
              预览
            </el-button>
          </div>
        </div>
      </template>

      <div class="parser-content">
        <!-- 左右分栏布局 -->
        <el-row :gutter="20" class="content-row">
          <!-- 左侧：可编辑的原始JSON -->
          <el-col :span="12" class="json-column">
            <div class="json-section">
              <div class="json-header">
                <h5>原始数据（可编辑）</h5>
                <div class="sync-status">
                  <el-icon v-if="jsonValidationStatus === 'valid'" class="status-icon valid">
                    <Check />
                  </el-icon>
                  <el-icon v-else-if="jsonValidationStatus === 'invalid'" class="status-icon invalid">
                    <Close />
                  </el-icon>
                  <el-icon v-else-if="jsonValidationStatus === 'syncing'" class="status-icon syncing">
                    <Loading />
                  </el-icon>
                  <span class="status-text">
                    {{ jsonValidationStatus === 'valid' ? '已同步' : 
                       jsonValidationStatus === 'invalid' ? '格式错误' : '同步中...' }}
                  </span>
                  <span v-if="lastSyncTime" class="sync-time">
                    ({{ formatTime(lastSyncTime) }})
                  </span>
                </div>
              </div>
              <el-card shadow="never" class="json-card">
                <el-input
                  v-model="editableJson"
                  type="textarea"
                  :rows="70"
                  placeholder="原始JSON数据..."
                  class="json-editor"
                  :class="{ 'json-error': jsonValidationStatus === 'invalid' }"
                  @input="handleJsonChange"
                />
                <div class="json-actions">
                  <el-button 
                    size="small" 
                    @click="syncToTables" 
                    type="success"
                    :disabled="jsonValidationStatus === 'invalid'"
                  >
                    手动同步
                  </el-button>
                  <el-button 
                    size="small" 
                    @click="formatJson" 
                    type="primary"
                    :disabled="jsonValidationStatus === 'invalid'"
                  >
                    格式化
                  </el-button>
                </div>
              </el-card>
            </div>
          </el-col>

          <!-- 右侧：数据库设计表格 -->
          <el-col :span="12" class="tables-column">
            <div class="result-section">
              <h5>数据库设计表格（可编辑）</h5>
              
              <el-card shadow="never" class="result-card">
                <!-- 实体表格 -->
                <div v-if="editableEntities.length > 0" class="entities-section">
                  <h6>实体表设计</h6>
                  <div v-for="(entity, entityIndex) in editableEntities" :key="entityIndex" class="entity-table">
                    <div class="table-header">
                      <el-input
                        v-model="entity.name"
                        placeholder="实体名称"
                        size="small"
                        class="entity-name-input"
                        @input="handleEntityChange"
                      />
                      <el-button
                        type="danger"
                        size="small"
                        @click="removeEntity(entityIndex)"
                        :icon="Delete"
                      >
                        删除实体
                      </el-button>
                    </div>
                    
                    <!-- 属性表格 -->
                    <el-table :data="entity.attributes" border stripe class="attribute-table">
                      <el-table-column label="字段英文名" min-width="200" align="left">
                        <template #default="{ row, $index }">
                          <el-input
                            v-model="row['字段英文名']"
                            placeholder="字段英文名"
                            size="small"
                            @input="handleAttributeChange"
                          />
                        </template>
                      </el-table-column>
                      <el-table-column label="字段中文名" min-width="200" align="left">
                        <template #default="{ row }">
                          <el-input
                            v-model="row['字段中文名']"
                            placeholder="字段中文名"
                            size="small"
                            @input="handleAttributeChange"
                          />
                        </template>
                      </el-table-column>
                      <el-table-column label="操作" width="100" align="center">
                        <template #default="{ $index }">
                          <el-button
                            type="danger"
                            size="small"
                            @click="removeAttribute(entityIndex, $index)"
                            :icon="Delete"
                          />
                        </template>
                      </el-table-column>
                    </el-table>
                    
                    <!-- 添加属性按钮 -->
                    <div class="add-attribute">
                      <el-button
                        type="primary"
                        size="small"
                        @click="addAttribute(entityIndex)"
                        :icon="Plus"
                      >
                        添加字段
                      </el-button>
                    </div>
                  </div>
                  
                  <!-- 添加实体按钮 -->
                  <div class="add-entity">
                    <el-button
                      type="primary"
                      @click="addEntity"
                      :icon="Plus"
                    >
                      添加实体
                    </el-button>
                  </div>
                </div>
                
                <!-- 关系表格 -->
                <div v-if="editableRelationships.length > 0" class="relationships-section">
                  <h6>关系表设计</h6>
                  <el-table :data="editableRelationships" border stripe class="relationship-table">
                    <el-table-column label="关系名称" min-width="180" align="left">
                      <template #default="{ row }">
                        <el-input
                          v-model="row.name"
                          placeholder="关系名称"
                          size="small"
                          @input="handleRelationshipChange"
                        />
                      </template>
                    </el-table-column>
                    <el-table-column label="源实体" min-width="150" align="left">
                      <template #default="{ row }">
                        <el-select
                          v-model="row.from"
                          placeholder="源实体"
                          size="small"
                          @change="handleRelationshipChange"
                        >
                          <el-option
                            v-for="entity in editableEntities"
                            :key="entity.name"
                            :label="entity.name"
                            :value="entity.name"
                          />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column label="目标实体" min-width="150" align="left">
                      <template #default="{ row }">
                        <el-select
                          v-model="row.to"
                          placeholder="目标实体"
                          size="small"
                          @change="handleRelationshipChange"
                        >
                          <el-option
                            v-for="entity in editableEntities"
                            :key="entity.name"
                            :label="entity.name"
                            :value="entity.name"
                          />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column label="关系类型" min-width="150" align="center">
                      <template #default="{ row }">
                        <el-select
                          v-model="row.type"
                          placeholder="关系类型"
                          size="small"
                          @change="handleRelationshipChange"
                        >
                          <el-option label="一对一" value="1:1" />
                          <el-option label="一对多" value="1:N" />
                          <el-option label="多对一" value="N:1" />
                          <el-option label="多对多" value="M:N" />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column label="操作" width="100" align="center">
                      <template #default="{ $index }">
                        <el-button
                          type="danger"
                          size="small"
                          @click="removeRelationship($index)"
                          :icon="Delete"
                        />
                      </template>
                    </el-table-column>
                  </el-table>
                  
                  <!-- 添加关系按钮 -->
                  <div class="add-relationship">
                    <el-button
                      type="primary"
                      size="small"
                      @click="addRelationship"
                      :icon="Plus"
                    >
                      添加关系
                    </el-button>
                  </div>
                </div>
                
                <!-- 保存按钮 -->
                <div class="save-actions">
                  <el-button type="success" @click="handleSave" :loading="saveLoading">
                    <el-icon><Check /></el-icon>
                    保存到仓库
                  </el-button>
                </div>
              </el-card>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Plus, Check, Close, Loading } from '@element-plus/icons-vue'

const props = defineProps({
  erData: {
    type: Object,
    default: () => ({})
  },
  requirement: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['save-to-repository'])

// 响应式数据
const saveLoading = ref(false)
const editableJson = ref('')
const editableEntities = ref([])
const editableRelationships = ref([])
const jsonValidationStatus = ref('valid') // 'valid', 'invalid', 'syncing'
const lastSyncTime = ref(null)

// 初始化数据
const initData = (data) => {
  try {
    // 设置可编辑的JSON
    editableJson.value = JSON.stringify(data, null, 2)
    
    // 设置实体数据
    if (data.entities && Array.isArray(data.entities)) {
      editableEntities.value = data.entities.map(entity => ({
        name: entity.name || '',
        attributes: entity.attribute ? entity.attribute.map(attr => ({
          '字段英文名': attr['字段英文名'] || '',
          '字段中文名': attr['字段中文名'] || ''
        })) : []
      }))
    } else {
      editableEntities.value = []
    }
    
    // 设置关系数据
    if (data.relationship && Array.isArray(data.relationship)) {
      editableRelationships.value = data.relationship.map(rel => ({
        name: rel.name || '',
        from: rel.from || '',
        to: rel.to || '',
        type: rel.type || '1:N'
      }))
    } else {
      editableRelationships.value = []
    }
    
    console.log('ERResultParser: 数据初始化完成', {
      entities: editableEntities.value,
      relationships: editableRelationships.value
    })
  } catch (error) {
    console.error('初始化数据失败:', error)
    ElMessage.error('数据初始化失败')
  }
}

// 监听erData变化，初始化数据
watch(() => props.erData, (newData) => {
  if (newData && Object.keys(newData).length > 0) {
    initData(newData)
  }
}, { immediate: true, deep: true })

// 处理JSON变化
const handleJsonChange = () => {
  try {
    const parsed = JSON.parse(editableJson.value)
    jsonValidationStatus.value = 'syncing'
    
    // JSON格式正确时自动同步到表格
    autoSyncToTables(parsed)
    
    jsonValidationStatus.value = 'valid'
    lastSyncTime.value = new Date()
  } catch (error) {
    jsonValidationStatus.value = 'invalid'
    console.warn('JSON格式错误:', error.message)
  }
}

// 自动同步JSON到表格
const autoSyncToTables = (parsedData) => {
  try {
    // 验证数据结构
    if (!parsedData || typeof parsedData !== 'object') {
      return
    }
    
    // 设置实体数据
    if (parsedData.entities && Array.isArray(parsedData.entities)) {
      editableEntities.value = parsedData.entities.map(entity => ({
        name: entity.name || '',
        attributes: entity.attribute ? entity.attribute.map(attr => ({
          '字段英文名': attr['字段英文名'] || '',
          '字段中文名': attr['字段中文名'] || ''
        })) : []
      }))
    } else {
      editableEntities.value = []
    }
    
    // 设置关系数据
    if (parsedData.relationship && Array.isArray(parsedData.relationship)) {
      editableRelationships.value = parsedData.relationship.map(rel => ({
        name: rel.name || '',
        from: rel.from || '',
        to: rel.to || '',
        type: rel.type || '1:N'
      }))
    } else {
      editableRelationships.value = []
    }
    
    console.log('ERResultParser: 自动同步完成', {
      entities: editableEntities.value,
      relationships: editableRelationships.value
    })
  } catch (error) {
    console.error('自动同步失败:', error)
  }
}

// 格式化JSON
const formatJson = () => {
  try {
    const parsed = JSON.parse(editableJson.value)
    editableJson.value = JSON.stringify(parsed, null, 2)
    ElMessage.success('JSON格式化成功')
  } catch (error) {
    ElMessage.error('JSON格式错误，无法格式化')
  }
}

// 格式化时间
const formatTime = (date) => {
  if (!date) return ''
  const now = new Date()
  const diff = now - date
  if (diff < 1000) return '刚刚'
  if (diff < 60000) return `${Math.floor(diff / 1000)}秒前`
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  return date.toLocaleTimeString()
}

// 同步JSON到表格
const syncToTables = () => {
  try {
    const parsed = JSON.parse(editableJson.value)
    initData(parsed)
    jsonValidationStatus.value = 'valid'
    lastSyncTime.value = new Date()
    ElMessage.success('数据同步成功')
  } catch (error) {
    ElMessage.error('JSON格式错误，无法同步')
  }
}

// 处理实体变化
const handleEntityChange = () => {
  updateJsonFromTables()
}

// 处理属性变化
const handleAttributeChange = () => {
  updateJsonFromTables()
}

// 处理关系变化
const handleRelationshipChange = () => {
  updateJsonFromTables()
}

// 从表格更新JSON
const updateJsonFromTables = () => {
  try {
    const updatedData = {
      ...props.erData,
      entities: editableEntities.value.map(entity => ({
        name: entity.name,
        attribute: entity.attributes.map(attr => ({
          '字段英文名': attr['字段英文名'],
          '字段中文名': attr['字段中文名']
        }))
      })),
      relationship: editableRelationships.value.map(rel => ({
        name: rel.name,
        from: rel.from,
        to: rel.to,
        type: rel.type
      }))
    }
    
    editableJson.value = JSON.stringify(updatedData, null, 2)
  } catch (error) {
    console.error('更新JSON失败:', error)
  }
}

// 添加实体
const addEntity = () => {
  editableEntities.value.push({
    name: `新实体${editableEntities.value.length + 1}`,
    attributes: []
  })
  updateJsonFromTables()
}

// 删除实体
const removeEntity = (entityIndex) => {
  editableEntities.value.splice(entityIndex, 1)
  // 同时删除相关的关系
  editableRelationships.value = editableRelationships.value.filter(rel => 
    rel.from !== editableEntities.value[entityIndex]?.name && 
    rel.to !== editableEntities.value[entityIndex]?.name
  )
  updateJsonFromTables()
}

// 添加属性
const addAttribute = (entityIndex) => {
  if (editableEntities.value[entityIndex]) {
    editableEntities.value[entityIndex].attributes.push({
      '字段英文名': '',
      '字段中文名': ''
    })
    updateJsonFromTables()
  }
}

// 删除属性
const removeAttribute = (entityIndex, attributeIndex) => {
  if (editableEntities.value[entityIndex]) {
    editableEntities.value[entityIndex].attributes.splice(attributeIndex, 1)
    updateJsonFromTables()
  }
}

// 添加关系
const addRelationship = () => {
  editableRelationships.value.push({
    name: '新关系',
    from: editableEntities.value[0]?.name || '',
    to: editableEntities.value[0]?.name || '',
    type: '1:N'
  })
  updateJsonFromTables()
}

// 删除关系
const removeRelationship = (relationshipIndex) => {
  editableRelationships.value.splice(relationshipIndex, 1)
  updateJsonFromTables()
}

// 预览
const handlePreview = () => {
  try {
    const parsed = JSON.parse(editableJson.value)
    console.log('预览数据:', parsed)
    ElMessage.success('预览功能开发中...')
  } catch (error) {
    ElMessage.error('JSON格式错误，无法预览')
  }
}

// 保存
const handleSave = async () => {
  try {
    saveLoading.value = true
    
    // 验证数据
    if (editableEntities.value.length === 0) {
      ElMessage.warning('请至少添加一个实体')
      return
    }
    
    // 验证实体名称
    for (const entity of editableEntities.value) {
      if (!entity.name.trim()) {
        ElMessage.warning('实体名称不能为空')
        return
      }
      if (entity.attributes.length === 0) {
        ElMessage.warning(`实体"${entity.name}"至少需要一个字段`)
        return
      }
      
      // 验证字段名称
      for (const attr of entity.attributes) {
        if (!attr['字段英文名'].trim() || !attr['字段中文名'].trim()) {
          ElMessage.warning(`实体"${entity.name}"的字段名称不能为空`)
          return
        }
      }
    }
    
    // 验证关系
    for (const rel of editableRelationships.value) {
      if (!rel.name.trim() || !rel.from || !rel.to) {
        ElMessage.warning('关系信息不完整')
        return
      }
    }
    
    // 构建保存数据 - 按照新的接口文档格式
    const saveData = {
      erId: props.erData.erId || null, // 新建时为null，更新时传入erId
      erName: props.erData.erName || '新ER模型',
      erJson: {
        entities: editableEntities.value.map(entity => ({
          name: entity.name,
          attribute: entity.attributes.map(attr => ({
            '字段英文名': attr['字段英文名'],
            '字段中文名': attr['字段中文名']
          }))
        })),
        relationship: editableRelationships.value.map(rel => ({
          name: rel.name,
          from: rel.from,
          to: rel.to,
          type: rel.type
        }))
      }
    }
    
    // 触发保存事件
    emit('save-to-repository', saveData)
    
    ElMessage.success('数据验证通过，已触发保存事件')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saveLoading.value = false
  }
}
</script>

<style scoped lang="scss">
.er-result-parser {
  height: 100%;
  
  .parser-card {
    height: 100%;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      h4 {
        margin: 0;
        color: #303133;
        font-size: 16px;
        font-weight: 600;
      }
    }
  }
  
  .parser-content {
    height: calc(100% - 60px);
    
    .content-row {
      height: 100%;
      
      .json-column,
      .tables-column {
        height: 100%;
        
        .json-section,
        .result-section {
          height: 100%;
          
          h5 {
            margin: 0 0 16px 0;
            color: #303133;
            font-size: 14px;
            font-weight: 600;
          }
        }
      }
      
      .json-column {
        .json-section {
          .json-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            
            h5 {
              margin: 0;
              color: #303133;
              font-size: 14px;
              font-weight: 600;
            }
            
            .sync-status {
              display: flex;
              align-items: center;
              gap: 6px;
              font-size: 12px;
              
              .status-icon {
                font-size: 14px;
                
                &.valid {
                  color: #67c23a;
                }
                
                &.invalid {
                  color: #f56c6c;
                }
                
                &.syncing {
                  color: #409eff;
                  animation: spin 1s linear infinite;
                }
              }
              
              .status-text {
                color: #606266;
              }
              
              .sync-time {
                color: #909399;
                font-size: 11px;
              }
            }
          }
        }
        
        .json-card {
          height: calc(100% - 60px);
          
          .json-editor {
            height: calc(100% - 80px);
            
            :deep(.el-textarea__inner) {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.4;
            }
            
            &.json-error {
              :deep(.el-textarea__inner) {
                border-color: #f56c6c;
                box-shadow: 0 0 0 2px rgba(245, 108, 108, 0.1);
              }
            }
          }
          
          .json-actions {
            margin-top: 12px;
            text-align: center;
            display: flex;
            gap: 8px;
            justify-content: center;
          }
        }
      }
      
      .tables-column {
        .result-card {
          height: calc(100% - 40px);
          overflow-y: auto;
          
          .entities-section,
          .relationships-section {
            margin-bottom: 24px;
            
            h6 {
              margin: 0 0 12px 0;
              color: #606266;
              font-size: 13px;
              font-weight: 600;
            }
          }
          
          .entity-table {
            margin-bottom: 20px;
            padding: 16px;
            border: 1px solid #e4e7ed;
            border-radius: 6px;
            background: #fafafa;
            
            .table-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 12px;
              
              .entity-name-input {
                width: 200px;
              }
            }
            
            .attribute-table {
              margin-bottom: 12px;
            }
            
            .add-attribute {
              text-align: center;
              margin-bottom: 16px;
            }
          }
          
          .add-entity {
            text-align: center;
            margin-bottom: 24px;
          }
          
          .relationship-table {
            margin-bottom: 12px;
          }
          
          .add-relationship {
            text-align: center;
            margin-bottom: 24px;
          }
          
          .save-actions {
            text-align: center;
            padding: 20px 0;
            border-top: 1px solid #e4e7ed;
          }
        }
      }
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
