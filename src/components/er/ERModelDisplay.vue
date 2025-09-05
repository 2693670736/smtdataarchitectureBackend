<template>
  <div class="er-model-display">
    <el-card class="display-card" shadow="never">
      <template #header>
        <div class="card-header">
          <h5>ER模型详情</h5>
          <div class="model-meta">
            <el-tag type="info" size="small"
              >{{ parsedEntities.length }} 个实体</el-tag
            >
            <el-tag type="success" size="small">{{
              model.updateAt || "未知时间"
            }}</el-tag>
          </div>
        </div>
      </template>

      <div class="model-content">
        <!-- 基本信息 -->
        <div class="basic-info">
          <h6>基本信息</h6>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="模型名称">{{
              model.erName
            }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{
              model.updateAt || "未知时间"
            }}</el-descriptions-item>
            <el-descriptions-item label="实体数量">{{
              parsedEntities.length
            }}</el-descriptions-item>
            <el-descriptions-item label="模型ID">{{
              model.erId
            }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 实体详情 -->
        <div class="entities-info">
          <h6>实体详情</h6>
          <div v-if="parsedEntities.length > 0" class="entities-list">
            <div
              v-for="(entity, index) in parsedEntities"
              :key="index"
              class="entity-item"
            >
              <div class="entity-header">
                <h6 class="entity-name">{{ entity.name }}</h6>
                <span class="attribute-count"
                  >{{ entity.attributes.length }} 个属性</span
                >
              </div>
              <div class="attributes-list">
                <el-tag
                  v-for="attr in entity.attributes"
                  :key="attr"
                  size="small"
                  class="attribute-tag"
                  :type="getAttributeType(attr)"
                >
                  {{ attr }}
                </el-tag>
              </div>
            </div>
          </div>
          <div v-else class="empty-entities">
            <el-empty description="暂无实体信息" :image-size="80" />
          </div>
        </div>

        <!-- 关系详情 -->
        <div class="relationships-info">
          <h6>关系详情</h6>
          <div v-if="parsedRelationships.length > 0" class="relationships-list">
            <div
              v-for="(rel, index) in parsedRelationships"
              :key="index"
              class="relationship-item"
            >
              <el-card shadow="never" class="relationship-card">
                <div class="relationship-content">
                  <div class="relationship-name">
                    <el-tag type="primary" size="small">{{ rel.name }}</el-tag>
                  </div>
                  <div class="relationship-connection">
                    <span class="entity-from">{{ rel.from }}</span>
                    <el-icon class="connection-arrow"><ArrowRight /></el-icon>
                    <span class="entity-to">{{ rel.to }}</span>
                    <el-tag type="info" size="small" class="relationship-type">{{ rel.type }}</el-tag>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
          <div v-else class="empty-relationships">
            <el-empty description="暂无关系信息" :image-size="80" />
          </div>
        </div>

        <!-- 结构化数据展示 -->
        <div class="structured-data">
          <h6>数据结构</h6>
          <el-card shadow="never" class="data-card">
            <div class="data-header">
              <span class="data-size">数据大小: {{ formatJsonSize(model.erJson) }}</span>
              <el-button size="small" @click="toggleJsonExpanded">
                {{ isJsonExpanded ? "收起JSON" : "查看JSON" }}
              </el-button>
            </div>
            
            <!-- 结构化展示 -->
            <div class="structured-content">
              <div class="data-section">
                <h6>实体列表</h6>
                <div v-for="(entity, index) in parsedEntities" :key="index" class="entity-structure">
                  <div class="entity-name-struct">{{ entity.name }}</div>
                  <div class="attributes-struct">
                    <div v-for="(attr, attrIndex) in entity.attributes" :key="attrIndex" class="attribute-struct">
                      {{ attr }}
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="data-section">
                <h6>关系列表</h6>
                <div v-for="(rel, index) in parsedRelationships" :key="index" class="relationship-struct">
                  {{ rel.name }}: {{ rel.from }} → {{ rel.to }} ({{ rel.type }})
                </div>
              </div>
            </div>
            
            <!-- JSON格式展示 -->
            <div v-show="isJsonExpanded" class="json-content">
              <pre class="json-text">{{ formatJson(model.erJson) }}</pre>
            </div>
          </el-card>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { ArrowRight } from "@element-plus/icons-vue";

// Props
const props = defineProps({
  model: {
    type: Object,
    required: true,
  },
});

// 响应式数据
const isJsonExpanded = ref(false);

// 计算属性
const parsedEntities = computed(() => {
  if (!props.model.erJson) return [];
  try {
    // 如果erJson是对象，直接使用；如果是字符串，则解析
    const data = typeof props.model.erJson === 'string' 
      ? JSON.parse(props.model.erJson) 
      : props.model.erJson;
    
    // 转换接口文档格式为组件期望的格式
    const entities = data.entities || [];
    return entities.map(entity => ({
      name: entity.name,
      attributes: entity.attribute ? entity.attribute.map(attr => 
        `${attr["字段英文名"]} (${attr["字段中文名"]})`
      ) : []
    }));
  } catch (error) {
    console.error("解析ER JSON失败:", error);
    return [];
  }
});

const parsedRelationships = computed(() => {
  if (!props.model.erJson) return [];
  try {
    // 如果erJson是对象，直接使用；如果是字符串，则解析
    const data = typeof props.model.erJson === 'string' 
      ? JSON.parse(props.model.erJson) 
      : props.model.erJson;
    
    return data.relationship || [];
  } catch (error) {
    console.error("解析关系数据失败:", error);
    return [];
  }
});

// 方法
const formatTime = (timestamp) => {
  if (!timestamp) return "未知时间";
  const date = new Date(timestamp);
  return date.toLocaleString("zh-CN");
};

const formatJsonSize = (jsonData) => {
  if (!jsonData) return "0 B";
  const jsonString = typeof jsonData === 'string' ? jsonData : JSON.stringify(jsonData);
  const size = new Blob([jsonString]).size;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const formatJson = (jsonData) => {
  if (!jsonData) return "";
  try {
    if (typeof jsonData === 'string') {
      const parsed = JSON.parse(jsonData);
      return JSON.stringify(parsed, null, 2);
    } else {
      return JSON.stringify(jsonData, null, 2);
    }
  } catch (error) {
    return typeof jsonData === 'string' ? jsonData : JSON.stringify(jsonData);
  }
};

const getAttributeType = (attr) => {
  const attrLower = attr.toLowerCase();
  if (attrLower.includes("id")) return "danger";
  if (attrLower.includes("name") || attrLower.includes("title"))
    return "primary";
  if (attrLower.includes("email")) return "warning";
  if (attrLower.includes("phone")) return "warning";
  if (attrLower.includes("date") || attrLower.includes("time")) return "info";
  if (
    attrLower.includes("price") ||
    attrLower.includes("salary") ||
    attrLower.includes("amount")
  )
    return "success";
  return "info";
};

const toggleJsonExpanded = () => {
  isJsonExpanded.value = !isJsonExpanded.value;
};
</script>

<style scoped lang="scss">
.er-model-display {
  .display-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      h5 {
        margin: 0;
        color: #2c3e50;
        font-size: 14px;
        font-weight: 600;
      }

      .model-meta {
        display: flex;
        gap: 8px;
      }
    }
  }

  .model-content {
    .basic-info,
    .entities-info,
    .json-info {
      margin-bottom: 24px;

      h6 {
        margin: 0 0 16px 0;
        color: #2c3e50;
        font-size: 13px;
        font-weight: 600;
        padding-bottom: 8px;
        border-bottom: 1px solid #e4e7ed;
      }
    }

    .entities-list {
      .entity-item {
        margin-bottom: 20px;
        padding: 16px;
        border: 1px solid #e4e7ed;
        border-radius: 6px;
        background: #fafafa;

        .entity-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;

          .entity-name {
            margin: 0;
            color: #2c3e50;
            font-size: 14px;
            font-weight: 600;
          }

          .attribute-count {
            font-size: 12px;
            color: #909399;
            background: #f0f9ff;
            color: #409eff;
            padding: 2px 8px;
            border-radius: 12px;
          }
        }

        .attributes-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;

          .attribute-tag {
            margin: 0;
          }
        }
      }
    }

    .empty-entities {
      padding: 40px 0;
      text-align: center;
    }

    .json-card {
      .json-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .json-size {
          font-size: 12px;
          color: #909399;
        }
      }

      .json-content {
        .json-text {
          margin: 0;
          font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
          font-size: 11px;
          line-height: 1.5;
          color: #2c3e50;
          background: #f8f9fa;
          padding: 12px;
          border-radius: 4px;
          white-space: pre-wrap;
          word-break: break-all;
          max-height: 300px;
          overflow-y: auto;
        }
      }
    }
  }
  
  // 结构化数据样式
  .structured-data {
    margin-top: 20px;
    
    .data-card {
      .data-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        
        .data-size {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .structured-content {
        .data-section {
          margin-bottom: 20px;
          
          h6 {
            margin: 0 0 12px 0;
            color: #303133;
            font-weight: 600;
          }
          
          .entity-structure {
            margin-bottom: 12px;
            padding: 12px;
            background: #f8f9fa;
            border-radius: 6px;
            border-left: 3px solid #409eff;
            
            .entity-name-struct {
              font-weight: 600;
              color: #303133;
              margin-bottom: 8px;
            }
            
            .attributes-struct {
              .attribute-struct {
                display: inline-block;
                margin: 2px 4px 2px 0;
                padding: 2px 8px;
                background: #e1f3d8;
                border-radius: 4px;
                font-size: 12px;
                color: #67c23a;
              }
            }
          }
          
          .relationship-struct {
            padding: 8px 12px;
            background: #f0f9ff;
            border-radius: 6px;
            border-left: 3px solid #67c23a;
            margin-bottom: 8px;
            font-size: 14px;
            color: #303133;
          }
        }
      }
    }
  }
  
  // 关系详情样式
  .relationships-info {
    margin-top: 20px;
    
    .relationships-list {
      .relationship-item {
        margin-bottom: 12px;
        
        .relationship-card {
          .relationship-content {
            .relationship-name {
              margin-bottom: 8px;
            }
            
            .relationship-connection {
              display: flex;
              align-items: center;
              gap: 8px;
              
              .entity-from, .entity-to {
                font-weight: 600;
                color: #303133;
              }
              
              .connection-arrow {
                color: #409eff;
              }
              
              .relationship-type {
                margin-left: 8px;
              }
            }
          }
        }
      }
    }
  }
}
</style>
