import { AlertCircle, Clock, CheckCircle } from "lucide-react";

const MintingGuide = () => {
  return (
    <div className="card p-4 mb-6 bg-blue-50 border-blue-200">
      <div className="flex items-center space-x-3 mb-4">
        <AlertCircle className="w-5 h-5 text-blue-600" />
        <h3 className="font-medium text-gray-900">铸造指南</h3>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-start space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">确保已连接钱包</p>
            <p className="text-gray-600">连接到你的私有链并导入正确的账户</p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">确认账户余额充足</p>
            <p className="text-gray-600">需要有足够的ETH支付Gas费用</p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Clock className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">避免频繁操作</p>
            <p className="text-gray-600">
              RPC有限流控制，请避免在短时间内重复点击。
              如果遇到&quot;too many errors&quot;错误，请等待几分钟后重试。
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">每个地址只能铸造一个SBT</p>
            <p className="text-gray-600">如果已经铸造过，请切换到查看页面</p>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
        <p className="text-xs font-medium text-yellow-800">
          如果遇到RPC限制错误，请等待0.21分钟后重试，或检查你的RPC端点配置。
        </p>
      </div>
    </div>
  );
};

export default MintingGuide;