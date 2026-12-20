import { ipLimiter, sourceKey } from './ip_limiter.ts';

describe('sourceKey', () => {
  it('keeps an IPv4 address whole', () => {
    expect(sourceKey('198.51.100.7')).toBe('198.51.100.7');
    expect(sourceKey('::ffff:198.51.100.7')).toBe('198.51.100.7');
  });

  it('reads an IPv6 address by its /64, however it is written', () => {
    for (const ip of ['2001:db8:1:2::1', '2001:0DB8:0001:0002:ffff:0:0:9', '2001:db8:1:2:0:0:0:0', '2001:db8:1:2::']) {
      expect(sourceKey(ip)).toBe('2001:db8:1:2::/64');
    }
    expect(sourceKey('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(sourceKey('::1')).toBe('0:0:0:0::/64');
  });

  it('keeps what is not an address as it is', () => {
    for (const ip of ['', 'unknown', '1::2::3', '2001:db8:1:2:3:4:5:6:7', 'g::1']) {
      expect(sourceKey(ip)).toBe(ip);
    }
  });
});

describe('ipLimiter', () => {
  it('blocks a source from its limit to the end of its window', () => {
    const limiter = ipLimiter({ limit: 2, windowMs: 1000, maxSources: 10 });
    expect(limiter.recordWrong('a', 0)).toBe(false);
    expect(limiter.blockedFor('a', 100)).toBe(0);
    expect(limiter.recordWrong('a', 100)).toBe(true);
    expect(limiter.blockedFor('a', 400)).toBe(600);
    expect(limiter.blockedFor('b', 400)).toBe(0);
    expect(limiter.blockedFor('a', 1000)).toBe(0);
    // A new window starts from nothing.
    expect(limiter.recordWrong('a', 1000)).toBe(false);
  });

  it('holds no more than maxSources, dropping the oldest first', () => {
    const limiter = ipLimiter({ limit: 1, windowMs: 1000, maxSources: 3 });
    for (const [i, key] of ['a', 'b', 'c', 'd'].entries()) limiter.recordWrong(key, i);
    expect(limiter.size).toBe(3);
    expect(limiter.blockedFor('a', 10)).toBe(0);
    for (const key of ['b', 'c', 'd']) expect(limiter.blockedFor(key, 10)).toBeGreaterThan(0);
  });
});
