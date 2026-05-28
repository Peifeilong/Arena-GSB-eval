<template>
  <div class="font-inter bg-gray-50 text-dark min-h-screen flex flex-col">
    <!-- 顶部导航 -->
    <header class="bg-white shadow-sm py-4 px-6 md:px-12">
      <div class="container mx-auto flex justify-between items-center">
        <h1
          class="text-[clamp(1.25rem,3vw,1.75rem)] font-bold text-primary flex items-center"
        >
          <i class="fa fa-calculator mr-3"></i>
          货物利润计算器
        </h1>
        <div class="text-sm text-gray-500">
          <i class="fa fa-info-circle mr-1"></i>
          支持卢布/人民币换算，计算利润及利润率
        </div>
      </div>
    </header>

    <!-- 主要内容区 -->
    <main class="flex-grow container mx-auto px-4 py-8 md:py-12">
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <!-- 输入表单区域 -->
        <div class="lg:col-span-2">
          <div
            class="bg-white rounded-xl p-6 md:p-8 card-shadow transition-custom hover:shadow-lg"
          >
            <h2
              class="text-xl md:text-2xl font-bold mb-6 pb-3 border-b border-gray-100"
            >
              <i class="fa fa-pencil-square-o text-primary mr-2"></i>输入参数
            </h2>

            <form @submit.prevent="calculateProfit" class="space-y-5">
              <!-- 货币汇率设置 -->
              <div class="p-4 bg-neutral rounded-lg">
                <h3 class="font-medium text-gray-700 mb-3 flex items-center">
                  <i class="fa fa-exchange text-primary mr-2"></i>货币换算设置
                </h3>
                <div>
                  <label
                    class="block text-gray-700 font-medium mb-2"
                    for="exchangeRate"
                  >
                    卢布兑人民币汇率 (1卢布 = ? 人民币)
                  </label>
                  <div class="relative">
                    <input
                      type="number"
                      id="exchangeRate"
                      v-model="formData.exchangeRate"
                      step="0.0001"
                      min="0"
                      class="w-full pl-3 pr-3 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                      placeholder="请输入汇率"
                      @input="convertRubToCny"
                    />
                  </div>
                  <p class="text-xs text-gray-500 mt-1">
                    提示：汇率会影响卢布→人民币换算结果
                  </p>
                </div>

                <!-- 卢布→人民币快捷换算 -->
                <div class="mt-4 pt-4 border-t border-gray-200">
                  <h4 class="font-medium text-gray-700 mb-2 flex items-center">
                    <i class="fa fa-calculator text-primary/70 mr-2 text-sm"></i
                    >卢布→人民币换算
                  </h4>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="relative">
                      <span
                        class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        >₽</span
                      >
                      <input
                        type="number"
                        v-model="rubAmount"
                        step="0.01"
                        min="0"
                        class="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-300 input-focus transition-custom"
                        placeholder="输入卢布金额"
                        @input="convertRubToCny"
                      />
                    </div>
                    <div class="relative">
                      <span
                        class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        >¥</span
                      >
                      <input
                        type="number"
                        v-model="cnyAmount"
                        step="0.01"
                        min="0"
                        readonly
                        class="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-300 bg-gray-50 cursor-not-allowed"
                        placeholder="人民币结果"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- 货物类型 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2">
                  货物类型 <span class="text-danger">*</span>
                </label>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <label
                    class="cursor-pointer flex flex-col"
                    v-for="(type, key) in typeSpeedParams"
                    :key="key"
                  >
                    <input
                      type="radio"
                      name="type"
                      :value="key"
                      v-model="formData.type"
                      class="hidden peer type-radio"
                      @change="setTypeSpeedDefaults"
                    />
                    <div
                      class="flex-1 flex items-center justify-center min-h-[5rem] border-2 rounded-lg p-3 text-center peer-checked:border-primary peer-checked:bg-primary/5 transition-custom"
                      :title="type.name"
                    >
                      <span class="font-medium text-sm line-clamp-2">{{ type.name }}</span>
                    </div>
                  </label>
                </div>
              </div>

              <!-- 快递速度 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2">
                  快递速度 <span class="text-danger">*</span>
                </label>
                <div class="grid grid-cols-3 gap-3">
                  <label
                    class="cursor-pointer"
                    v-for="speed in ['express', 'standard', 'economy']"
                    :key="speed"
                  >
                    <input
                      type="radio"
                      name="speed"
                      :value="speed"
                      v-model="formData.speed"
                      class="hidden peer speed-radio"
                      @change="setTypeSpeedDefaults"
                    />
                    <div
                      class="border-2 rounded-lg p-3 text-center peer-checked:border-primary peer-checked:bg-primary/5 transition-custom"
                    >
                      <span class="font-medium">{{
                        speed.charAt(0).toUpperCase() + speed.slice(1)
                      }}</span>
                    </div>
                  </label>
                </div>
              </div>

              <!-- 售价（仅人民币） -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="a">
                  售价（人民币） <span class="text-danger">*</span>
                </label>
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >¥</span
                  >
                  <input
                    type="number"
                    id="a"
                    v-model="formData.price"
                    step="0.01"
                    min="0"
                    required
                    class="w-full pl-8 pr-3 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入售价"
                    @change="checkAndCalculate"
                  />
                </div>
              </div>

              <!-- 成本（仅人民币） -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="b">
                  成本（人民币） <span class="text-danger">*</span>
                </label>
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >¥</span
                  >
                  <input
                    type="number"
                    id="b"
                    v-model="formData.cost"
                    step="0.01"
                    min="0"
                    required
                    class="w-full pl-8 pr-3 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入成本"
                    @change="checkAndCalculate"
                  />
                </div>
              </div>

              <!-- 重量（单位为克） -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="c">
                  重量 <span class="text-danger">*</span>
                </label>
                <div class="relative">
                  <input
                    type="number"
                    id="c"
                    v-model="formData.weight"
                    step="0.01"
                    min="0"
                    required
                    class="w-full pl-3 pr-12 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入重量"
                    @change="checkAndCalculate"
                  />
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >克</span
                  >
                </div>
              </div>

              <!-- 贴单费 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="tdf">
                  贴单费（人民币） <span class="text-danger">*</span>
                </label>
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >¥</span
                  >
                  <input
                    type="number"
                    id="tdf"
                    v-model="formData.labelFee"
                    step="0.01"
                    min="0"
                    required
                    class="w-full pl-8 pr-3 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入贴单费"
                    @change="checkAndCalculate"
                  />
                </div>
              </div>

              <!-- 挂号费 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="ghf">
                  挂号费（人民币） <span class="text-danger">*</span>
                </label>
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >¥</span
                  >
                  <input
                    type="number"
                    id="ghf"
                    v-model="formData.registrationFee"
                    step="0.01"
                    min="0"
                    required
                    class="w-full pl-8 pr-3 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入挂号费"
                    @change="checkAndCalculate"
                  />
                </div>
              </div>

              <!-- 运费费率 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="yffl">
                  运费费率 <span class="text-danger">*</span>
                </label>
                <div class="relative">
                  <input
                    type="number"
                    id="yffl"
                    v-model="formData.freightRate"
                    step="0.0001"
                    min="0"
                    max="1"
                    required
                    class="w-full pl-3 pr-12 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入运费费率"
                    @change="checkAndCalculate"
                  />
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >元/克</span
                  >
                </div>
              </div>

              <!-- 佣金费率 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="yjfl">
                  佣金费率
                </label>
                <div class="relative">
                  <input
                    type="number"
                    id="yjfl"
                    v-model="formData.commissionRate"
                    step="0.01"
                    min="0"
                    max="1"
                    class="w-full pl-3 pr-12 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入佣金费率"
                    @change="checkAndCalculate"
                  />
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >%</span
                  >
                </div>
              </div>

              <!-- 提现费率 -->
              <div>
                <label class="block text-gray-700 font-medium mb-2" for="txfl">
                  提现费率
                </label>
                <div class="relative">
                  <input
                    type="number"
                    id="txfl"
                    v-model="formData.withdrawalRate"
                    step="0.01"
                    min="0"
                    max="1"
                    class="w-full pl-3 pr-12 py-3 rounded-lg border border-gray-300 input-focus transition-custom"
                    placeholder="请输入提现费率"
                    @change="checkAndCalculate"
                  />
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >%</span
                  >
                </div>
              </div>

              <!-- 计算按钮 -->
              <div class="pt-4">
                <button
                  type="submit"
                  class="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 px-6 rounded-lg transition-custom flex items-center justify-center"
                >
                  <i class="fa fa-calculator mr-2"></i> 计算利润
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- 结果显示区域 -->
        <div class="lg:col-span-3">
          <div
            class="bg-white rounded-xl p-6 md:p-8 card-shadow transition-custom hover:shadow-lg h-full"
          >
            <h2
              class="text-xl md:text-2xl font-bold mb-6 pb-3 border-b border-gray-100"
            >
              <i class="fa fa-bar-chart text-primary mr-2"></i>计算结果
            </h2>

            <div
              id="resultContainer"
              class="space-y-6 opacity-0 transition-custom"
              :class="{ hidden: !showResult, 'opacity-100': showResult }"
            >
              <!-- 货币换算信息 -->
              <div class="p-4 bg-neutral rounded-lg">
                <h3 class="font-medium text-gray-500 mb-2">货币换算信息</h3>
                <div class="flex flex-wrap gap-x-8 gap-y-2">
                  <div class="flex items-center">
                    <span class="w-32 text-gray-600">使用汇率:</span>
                    <span id="resultExchangeRate" class="font-medium">{{
                      resultData.exchangeRate.toFixed(4)
                    }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="w-32 text-gray-600">换算基准:</span>
                    <span class="font-medium"
                      >1 卢布 =
                      <span id="resultRUBToCNY">{{
                        resultData.exchangeRate.toFixed(4)
                      }}</span>
                      人民币</span
                    >
                  </div>
                </div>
              </div>

              <!-- 货物类型和快递速度信息 -->
              <div class="p-4 bg-neutral rounded-lg">
                <h3 class="font-medium text-gray-500 mb-2">货物与快递信息</h3>
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div class="flex items-center">
                    <span class="w-24 text-gray-600">货物类型:</span>
                    <span id="resultType" class="font-medium">{{
                      resultData.typeName
                    }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="w-24 text-gray-600">快递速度:</span>
                    <span id="resultSpeed" class="font-medium">{{
                      resultData.speedName
                    }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="w-24 text-gray-600">挂号费:</span>
                    <span id="resultGhf" class="font-medium"
                      >{{ resultData.registrationFee.toFixed(2) }} 元</span
                    >
                  </div>
                  <div class="flex items-center">
                    <span class="w-24 text-gray-600">运费费率:</span>
                    <span id="resultYffl" class="font-medium"
                      >{{ resultData.freightRate.toFixed(4) }} 元/克</span
                    >
                  </div>
                </div>
              </div>

              <!-- 费用明细 -->
              <div>
                <h3 class="font-medium text-gray-500 mb-3">费用明细</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">售价</span>
                      <span id="resultA" class="font-semibold"
                        >¥ {{ resultData.price.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">用户输入成本</span>
                      <span id="resultB" class="font-semibold"
                        >¥ {{ resultData.cost.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">运费</span>
                      <span id="resultYf" class="font-semibold"
                        >¥ {{ resultData.freight.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">贴单费</span>
                      <span id="resultTdf" class="font-semibold"
                        >¥ {{ resultData.labelFee.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">平台佣金</span>
                      <span id="resultYj" class="font-semibold"
                        >¥ {{ resultData.commission.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">提现手续费</span>
                      <span id="resultTxf" class="font-semibold"
                        >¥ {{ resultData.withdrawalFee.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                  <div
                    class="p-4 border border-gray-100 rounded-lg hover:border-primary/30 transition-custom md:col-span-2"
                  >
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600 font-medium"
                        >总成本（用户输入成本+各项费用）</span
                      >
                      <span
                        id="resultTotalCost"
                        class="font-semibold text-primary"
                        >¥ {{ resultData.totalCost.toFixed(2) }}</span
                      >
                    </div>
                  </div>
                </div>
              </div>

              <!-- 利润结果及两种利润率 -->
              <div
                class="p-6 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20"
              >
                <h3 class="font-medium text-gray-500 mb-4">最终利润及利润率</h3>
                <div class="flex flex-col items-center justify-center">
                  <div
                    id="resultLr"
                    class="text-[clamp(2rem,5vw,3rem)] font-bold mb-4"
                    :class="
                      resultData.profit > 0
                        ? 'text-danger'
                        : resultData.profit === 0
                          ? 'text-black'
                          : 'text-success'
                    "
                  >
                    ¥ {{ resultData.profit.toFixed(2) }}
                  </div>

                  <div
                    class="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-md mt-4"
                  >
                    <div
                      class="bg-white p-4 rounded-lg border border-gray-100 text-center"
                    >
                      <div class="text-sm text-gray-500 mb-1">销售利润率</div>
                      <div
                        id="resultSalesProfitRate"
                        class="text-xl font-semibold"
                        :class="
                          resultData.profit > 0
                            ? 'text-danger'
                            : resultData.profit === 0
                              ? 'text-black'
                              : 'text-success'
                        "
                      >
                        {{ resultData.salesProfitRate }}
                      </div>
                    </div>
                    <div
                      class="bg-white p-4 rounded-lg border border-gray-100 text-center"
                    >
                      <div class="text-sm text-gray-500 mb-1">成本利润率</div>
                      <div
                        id="resultCostProfitRate"
                        class="text-xl font-semibold"
                        :class="
                          resultData.profit > 0
                            ? 'text-danger'
                            : resultData.profit === 0
                              ? 'text-black'
                              : 'text-success'
                        "
                      >
                        {{ resultData.costProfitRate }}
                      </div>
                    </div>
                  </div>

                  <div
                    id="profitIndicator"
                    class="text-sm px-4 py-1 rounded-full mt-4"
                    :class="
                      resultData.profit > 0
                        ? 'bg-danger/10 text-danger'
                        : resultData.profit === 0
                          ? 'bg-gray-100 text-black'
                          : 'bg-success/10 text-success'
                    "
                  >
                    {{
                      resultData.profit > 0
                        ? "盈利状态"
                        : resultData.profit === 0
                          ? "持平状态"
                          : "亏损状态"
                    }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 初始提示 -->
            <div
              id="initialMessage"
              class="text-center py-12 text-gray-500"
              v-if="!showResult"
            >
              <i class="fa fa-lightbulb-o text-4xl mb-4 text-primary/50"></i>
              <p>请填写左侧表单并点击"计算利润"按钮获取结果</p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="bg-white border-t border-gray-200 py-6 px-6">
      <div class="container mx-auto text-center text-gray-500 text-sm">
        <p>© 2023 货物利润计算器 | 支持卢布/人民币换算</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

// 类型+速度对应的参数
const typeSpeedParams = {
  1: {
    name: "1.超级轻小件（Extra Small）",
    express: { ghf: 3, yffl: 0.045 },
    standard: { ghf: 3, yffl: 0.035 },
    economy: { ghf: 3, yffl: 0.025 },
  },
  2: {
    name: "2.低客单轻小件（Budget）",
    express: { ghf: 23, yffl: 0.033 },
    standard: { ghf: 23, yffl: 0.025 },
    economy: { ghf: 23, yffl: 0.017 },
  },
  3: {
    name: "3.轻小件（Small）",
    express: { ghf: 16, yffl: 0.045 },
    standard: { ghf: 16, yffl: 0.035 },
    economy: { ghf: 16, yffl: 0.025 },
  },
  4: {
    name: "4.大件（Big）",
    express: { ghf: 36, yffl: 0.033 },
    standard: { ghf: 36, yffl: 0.025 },
    economy: { ghf: 36, yffl: 0.017 },
  },
  5: {
    name: "5.高客单小件（Premium Small）",
    express: { ghf: 22, yffl: 0.045 },
    standard: { ghf: 22, yffl: 0.035 },
    economy: { ghf: 22, yffl: 0.025 },
  },
  6: {
    name: "6.高客单大件（Premium Big）",
    express: { ghf: 62, yffl: 0.033 },
    standard: { ghf: 62, yffl: 0.028 },
    economy: { ghf: 62, yffl: 0.023 },
  },
};

// 表单数据
const formData = ref({
  exchangeRate: 0.08,
  type: "1",
  speed: "express",
  price: 0,
  cost: 0,
  weight: 0,
  labelFee: 3.0,
  registrationFee: 3.0,
  freightRate: 0.045,
  commissionRate: 0.17,
  withdrawalRate: 0.01,
});

// 卢布人民币换算
const rubAmount = ref("");
const cnyAmount = ref("");

// 结果数据
const resultData = ref({
  exchangeRate: 0.08,
  typeName: "",
  speedName: "",
  price: 0,
  cost: 0,
  freight: 0,
  labelFee: 0,
  commission: 0,
  withdrawalFee: 0,
  totalCost: 0,
  profit: 0,
  salesProfitRate: "0%",
  costProfitRate: "0%",
  registrationFee: 0,
  freightRate: 0,
});

// 显示结果标志
const showResult = ref(false);

// 根据选中的货物类型和快递速度设置挂号费和运费费率默认值
function setTypeSpeedDefaults() {
  const params = typeSpeedParams[formData.value.type][formData.value.speed];
  formData.value.labelFee = 3.0; // 贴单费固定默认3元
  formData.value.registrationFee = params.ghf;
  formData.value.freightRate = params.yffl;
}

// 卢布→人民币实时换算
function convertRubToCny() {
  const rub = parseFloat(rubAmount.value) || 0;
  const rate = parseFloat(formData.value.exchangeRate) || 0;
  cnyAmount.value = (rub * rate).toFixed(2);

  // 如果已有计算结果，汇率变化时重新计算利润
  if (showResult.value) {
    calculateProfit();
  }
}

// 检查所有必填字段是否已填写
function checkAllFilled() {
  return (
    formData.value.price > 0 &&
    formData.value.cost >= 0 &&
    formData.value.weight >= 0 &&
    formData.value.labelFee >= 0 &&
    formData.value.registrationFee >= 0 &&
    formData.value.freightRate >= 0
  );
}

// 检查并计算
function checkAndCalculate() {
  if (checkAllFilled()) {
    calculateProfit();
  }
}

// 计算利润
function calculateProfit() {
  // 处理输入值
  const type = formData.value.type;
  const speed = formData.value.speed;
  const exchangeRate = parseFloat(formData.value.exchangeRate);
  const price = parseFloat(formData.value.price);
  const cost = parseFloat(formData.value.cost);
  const weight = parseFloat(formData.value.weight);
  const labelFee = parseFloat(formData.value.labelFee);
  const registrationFee = parseFloat(formData.value.registrationFee);
  const freightRate = parseFloat(formData.value.freightRate);
  const commissionRate = parseFloat(formData.value.commissionRate);
  const withdrawalRate = parseFloat(formData.value.withdrawalRate);

  // 计算各项费用
  const freight = parseFloat(
    (weight * freightRate + registrationFee).toFixed(2),
  ); // 运费
  const commission = parseFloat((commissionRate * price).toFixed(2)); // 平台佣金
  const withdrawalFee = parseFloat((withdrawalRate * price).toFixed(2)); // 提现手续费
  const profit = parseFloat(
    (price - cost - freight - labelFee - commission - withdrawalFee).toFixed(2),
  ); // 利润

  // 计算总成本
  const totalCost = parseFloat(
    (cost + freight + labelFee + commission + withdrawalFee).toFixed(2),
  );

  // 计算销售利润率（利润/售价 * 100%）
  let salesProfitRate = "0%";
  if (price > 0) {
    salesProfitRate = parseFloat(((profit / price) * 100).toFixed(2)) + "%";
  }

  // 计算成本利润率（利润/总成本 * 100%）
  let costProfitRate = "0%";
  if (totalCost > 0) {
    costProfitRate = parseFloat(((profit / totalCost) * 100).toFixed(2)) + "%";
  }

  // 更新结果数据
  resultData.value = {
    exchangeRate,
    typeName: typeSpeedParams[type].name,
    speedName: speed.charAt(0).toUpperCase() + speed.slice(1),
    price,
    cost,
    freight,
    labelFee,
    commission,
    withdrawalFee,
    totalCost,
    profit,
    salesProfitRate,
    costProfitRate,
    registrationFee,
    freightRate,
  };

  // 显示结果
  showResult.value = true;
}

// 初始化
setTypeSpeedDefaults();

// 监听输入框失去焦点，格式化数值
const formatInput = (value, decimalPlaces = 2) => {
  if (!value) return "";
  return parseFloat(value).toFixed(decimalPlaces);
};

// 为所有数字输入框添加失去焦点格式化
watch(
  formData,
  (newVal) => {
    // 处理汇率和运费费率（4位小数）
    if (newVal.exchangeRate) {
      formData.value.exchangeRate = formatInput(newVal.exchangeRate, 4);
    }
    if (newVal.freightRate) {
      formData.value.freightRate = formatInput(newVal.freightRate, 4);
    }
  },
  { deep: true },
);
</script>

<style>
@reference "../../style.css";

@layer utilities {
  .content-auto {
    content-visibility: auto;
  }
  .card-shadow {
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
  .input-focus {
    @apply focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none;
  }
  .transition-custom {
    @apply transition-all duration-300 ease-in-out;
  }
}
</style>
