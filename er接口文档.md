## 🏗️ **ER模型生成功能接口**

### **1. 获取需求列表**

#### **接口信息**
- **URL**: `/api/requirement/query`
- **方法**: `POST`
- **描述**: 获取需求列表，用于ER模型生成

#### **请求参数**
```javascript
{
  "pageNum": 1,           // 页码，默认1
  "pageSize": 10,     // 每页数量，默认10
  "keyword":"跨境电商",
  "startTime": "",       // 最早时间，非必填
  "endTime": ""   // 最晚时间，非必填
}
```

#### **期望响应**
```javascript
{ 
  "code": 00,
  "msg": "操作成功",
  "data": {
    "total": 2,
    "record": [
      {
        "requirementId": 1,
        "requirementName": "会员订单管理系统需求",
        "updateAt":"2025-8-20 17:00:00",
        "context": "我们公司需要开发一个会员订单管理系统，主要功能包括：1. 会员注册、登录、信息管理；2. 商品展示、搜索、购买；3. 订单创建、支付、跟踪；4. 会员等级、积分管理",
        "jsonText":{\"raw_text\":\"请设计一张 {表名} 表，字段为 {字段集合}\",\"variables\":[{\"name\":\"表名\",\"desc\":\"数据库表的名称\",\"value\":\"商品\"},{\"name\":\"字段集合\",\"desc\":\"字段及数据类型说明\",\"value\":\"价格\"}]  
    }}
          ......
    ]
  }
}


### **2. 修改需求**

#### **接口信息**
- **URL**: `/api/requirement/edit`
- **方法**: `PUT`
- **描述**: 将修改的需求提交至数据库

#### **请求参数**
```javascript
{ 
        "requirementId": 1,
        "requirementName": "会员订单管理系统需求(修改版)",
        "context": "我们公司需要开发一个会员订单管理系统，主要功能包括：1. 会员注册、登录、信息管理；2. 商品展示、搜索、购买；3. 订单创建、支付、跟踪；4. 会员等级、积分管理",
        "jsonText":{\"raw_text\":\"请设计一张 {表名} 表，字段为 {字段集合}\",\"variables\":[{\"name\":\"表名\",\"desc\":\"数据库表的名称\",\"value\":\"商品\"},{\"name\":\"字段集合\",\"desc\":\"字段及数据类型说明\",\"value\":\"价格\"}]  
 
}
```

#### **期望响应**
```javascript
{
    "msg":"操作成功",
    "code":0
}









### **3. 生成ER模型**

#### **接口信息**
- **URL**: `/api/er/generate`
- **方法**: `POST`
- **描述**: 根据需求生成ER模型

#### **请求报文**
```javascript
{
  "requirementId":1
}
```

#### **期望响应**
```javascript
{
  "code": 00,
  "msg": "er模型生成成功",
  "data": {
    "erId": 10,
    "erName": "111",
    "erJson"{
    entities: [
        {
          name: "member",
          attribute: [
            {"字段英文名": "memberid", "字段中文名": "会员id"},
            {"字段英文名": "grade", "字段中文名": "等级"}
          ]
        },
        {
          name: "order",
          attribute: [
            {"字段英文名": "orderID", "字段中文名": "订单ID"},
            {"字段英文名": "orderNumber", "字段中文名": "订单号"},
            {"字段英文名": "createTime", "字段中文名": "创建时间"},
            {"字段英文名": "updateTime", "字段中文名": "修改时间"}
          ]
        }
      ],
      relationship: [
        {
          name: "创建",
          from: "member",
          to: "订单",
          type: "1:N"
        }
      ]
}
  }
}
```

### **4. 获取ER模型列表**

#### **接口信息**
- **URL**: `/api/er/query`
- **方法**: `POST`
- **描述**: 获取ER模型列表

#### **请求参数**
```javascript
{
  "pageNum": 1,           // 页码，默认1，非必填
  "pageSize": 10,     // 每页数量，默认10，非必填
  "startTime":"2025-08-01",//非必填
  "endTime":"2025-08-31",//非必填
  "erName":"图书"        //非必填

}
```

#### **期望响应**
```javascript
{
  "code": 00,
  "msg": "查询成功",
  "data": {
   "record":[
    {
      "erId":10,                       //非常关键，要通过erid去查er模型的详细信息
      "erName":"图书管理系统",
      "description":"示例模型",
      "updateAt":"2025-08-15"
    },
    ......
   ],
   "total":25
  }
}

```

### **5. 创建ER模型**

#### **接口信息**
- **URL**: `/api/er/edit`
- **方法**: `PUT`
- **描述**: 修改ER模型到仓库

#### **请求报文**
```javascript
{
    "erId": 10,
    "erName": "111",
    "description":"",
    "erJson":{
    "entities": [
      {
        "name": "member",
        "attribute": [
          {
            "字段英文名": "memberid",
            "字段中文名": "会员id"
          },
          {
            "字段英文名": "grade",
            "字段中文名": "等级"
          }
        ]
      },
      {
        "name": "order",
        "attribute": [
          {
            "字段英文名": "orderID",
            "字段中文名": "订单ID"
          },
          {
            "字段英文名": "orderNumber",
            "字段中文名": "订单号"
          },
          {
            "字段英文名": "createTime",
            "字段中文名": "创建时间"
          },
          {
            "字段英文名": "updateTime",
            "字段中文名": "修改时间"
          }
        ]
      }],
    "relationship": [
      {
        "name": "创建",
        "from": "member",
        "to": "订单",
        "type": "1:N"
      }
    ]
    },
  }

```

#### **期望响应**
```javascript
{
  "code": 00,
  "msg": "操作成功",
}
```

### **6. 更新ER模型**//可以复用接口5

### **7. 删除ER模型**

#### **接口信息**
- **URL**: `/api/er/remove/{erId}
- **方法**: `DELETE`
- **描述**: 删除ER模型

#### **请求参数**
```javascript
// 路径参数
{
  "erId": 2 , // ER模型ID
}
```

#### **期望响应**
```javascript
{
  "code": 00,
  "msg": "删除成功",

}
```

### **8. 查询某个ER模型详情**

#### **接口信息**
- **URL**: `/api/er/{erId}
- **方法**: `GET`
- **描述**: 查询某一个ER模型详情

#### **请求参数**
```javascript
// 路径参数
{
  "erId": 2
}
```

#### **期望响应**
```javascript
{
  "code": 00,
  "msg": "生成成功",
  "data": {
    "erId": 10,
    "erName": "111",
    "description":"",
    "erJson":{
    "entities": [
      {
        "name": "member",
        "attribute": [
          {
            "字段英文名": "memberid",
            "字段中文名": "会员id"
          },
          {
            "字段英文名": "grade",
            "字段中文名": "等级"
          }
        ]
      },
      {
        "name": "order",
        "attribute": [
          {
            "字段英文名": "orderID",
            "字段中文名": "订单ID"
          },
          {
            "字段英文名": "orderNumber",
            "字段中文名": "订单号"
          },
          {
            "字段英文名": "createTime",
            "字段中文名": "创建时间"
          },
          {
            "字段英文名": "updateTime",
            "字段中文名": "修改时间"
          }
        ]
      }],
    "relationship": [
      {
        "name": "创建",
        "from": "member",
        "to": "订单",
        "type": "1:N"
      }
    ]
    },
    "updateAt":"2025-8-15"
  }
}
```

