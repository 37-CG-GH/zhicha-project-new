import { NextResponse } from 'next/server';

// 用户上传的音乐文件
const userMusicTracks = [
  {
    name: '歌曲1',
    artist: '本地音乐',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fnull+-+null%281%29.mp3&nonce=7e95ceac-5d88-4911-bfa8-24becfdc673b&project_id=7631453020714221602&sign=47aa2bd12a2f7d0fb5c40013287dbe36ae0ebdbf9ce33f1ba6b1fe7465e405f8',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '歌曲2',
    artist: '本地音乐',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fnull+-+null%283%29.mp3&nonce=8c93db1d-e93e-42e2-a6c0-4ae28b6f55c6&project_id=7631453020714221602&sign=841a66ef1684ec62491b5898f5150dac4101f50e006b07a8487794f1030a9127',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '歌曲3',
    artist: '本地音乐',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fnull+-+null%285%29.mp3&nonce=27793afd-8ce9-4256-9fa2-c4465e689b29&project_id=7631453020714221602&sign=668d5e5359668612c138f9c37959e89a72237bc7ecbd17983f6f9f54234977ae',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '歌曲4',
    artist: '本地音乐',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fnull+-+null%286%29.mp3&nonce=111fcf70-9d24-4914-b002-14c817f8131a&project_id=7631453020714221602&sign=42c125710fa0d4637e447a9dd07aaf6a790da6ba2a712111152decaf63a6e05f',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '歌曲5',
    artist: '本地音乐',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fnull+-+null%288%29.mp3&nonce=5988ed52-efe3-4311-8732-7414eaac16a2&project_id=7631453020714221602&sign=199766511422a51675f1f4d7fa3f1aeafedef3c6118ac4f4c34c924029a76f97',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '花海',
    artist: '周杰伦',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E8%8A%B1%E6%B5%B7%281%29.mp3&nonce=ce3506c8-1ca7-421c-af3b-805b2ea218c2&project_id=7631453020714221602&sign=b521556575234b6ded89c36c3123cd4d868e237fba7a484eb443eba39f6411ac',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '唯一',
    artist: '邓紫棋',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E5%94%AF%E4%B8%80-%E9%82%93%E7%B4%AB%E6%A3%8B%281%29.mp3&nonce=45988ccc-84f8-4109-8dfb-b4faa5b5e66f&project_id=7631453020714221602&sign=1a60d36a5988332a3b14faa960e354f771a837a2e0f33c18b7ac0c2f03bb9645',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
  {
    name: '我怀念的',
    artist: '孙燕姿',
    url: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E6%88%91%E6%80%80%E5%BF%B5%E7%9A%84%281%29.mp3&nonce=b95e1087-bd01-40e0-9833-07379c7ec8b9&project_id=7631453020714221602&sign=7a9ccfdfed76bc9bc712955a6846abdf47d3d398102dbb43675d21cefc96eed2',
    picurl: 'https://www.soundhelix.com/images/soundhelix-banner.png',
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: userMusicTracks,
  });
}
