import { Injectable } from '@nestjs/common';
import { AiChatRequestDto, StatusEvent, ContentEvent, ErrorEvent, DoneEvent, ThinkEvent } from './ai-chat.dto';

interface Session {
  id: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  createdAt: number;
}

@Injectable()
export class AiChatService {
  private sessions: Map<string, Session> = new Map();

  private generateSessionId(): string {
    return `sess-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  private generateMockResponse(content: string): string {
    const responses: Record<string, string> = {
      '帮我分析一下最近一周的设备告警趋势':
        '根据最近一周的设备告警数据分析，整体告警数量呈下降趋势，环比上周减少了15%。主要告警类型集中在温度异常和网络连接问题。建议关注机房空调系统运行状态，并检查网络设备的稳定性。',
      '最近一周设备告警趋势如何？':
        '根据最近一周的设备告警数据分析，整体告警数量呈下降趋势，环比上周减少了15%。主要告警类型集中在温度异常和网络连接问题。建议关注机房空调系统运行状态，并检查网络设备的稳定性。',
      '那环比上周呢？':
        '环比上周，告警数量下降了15%，其中温度异常告警减少了23%，网络连接问题减少了18%。这可能与近期的设备维护和优化有关。',
      '帮我总结一下':
        '总结来看，最近一周设备告警情况整体向好，告警数量持续下降。建议继续保持当前的维护节奏，定期检查关键设备状态。',
      '测试':
        ' 日期 | 总告警数 | 主要类型 | 备注 |\n| :--- | :---: | :--- | :--- |',
    };
    return responses[content] || `您问的是："${content}"。这是一个模拟的AI回答，用于演示SSE流式响应功能。实际应用中，这里会调用真实的AI服务来生成回答。`;
  }

  async *streamChat(request: AiChatRequestDto): AsyncGenerator<string> {
    const sessionId = request.sessionId || this.generateSessionId();

    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, {
        id: sessionId,
        messages: [],
        createdAt: Date.now(),
      });
    }

    const session = this.sessions.get(sessionId)!;
    session.messages.push({ role: 'user', content: request.content });
    //
    // yield this.formatSseEvent('status', {
    //   code: 0,
    //   sessionId,
    //   stage: 'understanding',
    //   message: '理解问题中...',
    //   result: '理解问题中...',
    // });
    //
    // await this.delay(500);
    //
    // yield this.formatSseEvent('status', {
    //   code: 0,
    //   sessionId,
    //   stage: 'retrieving',
    //   message: '资料检索中',
    //   detail: '正在检索设备告警相关文档...',
    //   result: '资料检索中',
    // });
    //
    // await this.delay(800);
    //
    // yield this.formatSseEvent('status', {
    //   code: 0,
    //   sessionId,
    //   stage: 'organizing',
    //   message: '正在检索设备告警相关文档',
    //   result: '',
    // });

    await this.delay(500);

    // ========== 模拟深度思考过程（think 事件） ==========
    const thinkSteps = [
      '正在分析用户问题意图...',
      '根据问题类型，初步判断需要检索设备告警、趋势分析相关数据...',
      '结合历史会话上下文，识别到用户关注的是"最近一周"的时间范围...',
      '检索到相关设备告警数据共 156 条，正在筛选关键信息...',
      '正在进行趋势分析和数据聚合，计算环比变化率...',
      '已生成分析结论，准备输出最终回答。',
    ];

    for (let i = 0; i < thinkSteps.length; i++) {
      yield this.formatSseEvent('think', {
        code: 0,
        sessionId,
        isthinking: true,
        think: thinkSteps[i],
        result: '',
      } as ThinkEvent);
      await this.delay(200 + Math.random() * 300);
    }
    // ========== 思考过程结束 ==========

    const response = this.generateMockResponse(request.content);

    let chunks: string[];
    let index: number;

    if (request.content === '测试') {
      chunks = ['\n\n###', ' 3. 每日', '告警趋势简', '表\n|', ' 日期 |', ' 总告警数', ' |', ' 主要类型 |', ' 备注 |', '\n| :---', ' | :---:', ' | :--- |', ' :--- |'];
      index = 0;
    } else {
      chunks = response.split('');
      index = 0;
    }

    for (const chunk of chunks) {
      yield this.formatSseEvent('content', {
        code: 0,
        sessionId,
        delta: chunk,
        index: index++,
        result: chunk,
      });
      await this.delay(30 + Math.random() * 50);
    }

    session.messages.push({ role: 'assistant', content: response });

    // yield this.formatSseEvent('done', {
    //   code: 0,
    //   sessionId,
    //   finishReason: 'stop',
    // });
  }

  private formatSseEvent(event: string, data: any): string {
    return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
