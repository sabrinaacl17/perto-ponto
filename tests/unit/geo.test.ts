import { describe, expect, it } from 'vitest'
import { formatKm, haversineKm, insideRoBounds, pointInGeometry, type Geometry } from '@/lib/geo'

describe('haversineKm (linha reta)', () => {
  it('é zero no mesmo ponto e simétrica', () => {
    const a = { lat: -10.4, lng: -62.4 }
    const b = { lat: -8.76, lng: -63.9 }
    expect(haversineKm(a, a)).toBe(0)
    expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a), 9)
  })
  it('um grau de latitude mede cerca de 111,2 km', () => {
    expect(haversineKm({ lat: -10, lng: -63 }, { lat: -11, lng: -63 })).toBeCloseTo(111.195, 2)
  })
})

describe('pointInGeometry', () => {
  // Quadrado com furo, em coordenadas abstratas de teste.
  const square: Geometry = {
    type: 'Polygon',
    coordinates: [
      [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]],
      [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]],
    ],
  }
  it('detecta dentro, fora e dentro do furo', () => {
    expect(pointInGeometry({ lng: 2, lat: 2 }, square)).toBe(true)
    expect(pointInGeometry({ lng: 12, lat: 2 }, square)).toBe(false)
    expect(pointInGeometry({ lng: 5, lat: 5 }, square)).toBe(false)
  })
  it('funciona com MultiPolygon', () => {
    const multi: Geometry = { type: 'MultiPolygon', coordinates: [square.coordinates as never, [[[20, 20], [30, 20], [30, 30], [20, 30], [20, 20]]]] }
    expect(pointInGeometry({ lng: 25, lat: 25 }, multi)).toBe(true)
  })
})

describe('auxiliares', () => {
  it('limita GPS ao retângulo de Rondônia', () => {
    expect(insideRoBounds({ lat: -10.9, lng: -62.8 })).toBe(true)
    expect(insideRoBounds({ lat: -23.5, lng: -46.6 })).toBe(false)
  })
  it('formata distâncias', () => {
    expect(formatKm(0.4)).toBe('menos de 1 km')
    expect(formatKm(3.25)).toBe('3,3 km')
    expect(formatKm(87.6)).toBe('88 km')
    expect(formatKm(1234)).toBe('1.234 km')
  })
})
