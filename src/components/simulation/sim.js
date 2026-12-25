/* eslint-disable */

import * as THREE from "three/webgpu";
import {
    Fn, If, Loop, Break, instancedArray, instanceIndex, vertexIndex, uniform, uv,
    float, uint, int, vec2, vec3, vec4, select, mix, hash, max, min, sqrt, exp,
    atomicAdd, atomicMax, atomicLoad, atomicStore, floatBitsToUint, uintBitsToFloat,
    positionLocal, varying, transformNormalToView,
} from "three/tsl";

import {
    VERTEX_COUNT, DOMAIN_M, DX, VIS, DT, SECONDS_PER_YEAR, PARTICLE_COUNT, BETA_FILTER, FIXED_ONE,
    GRAVITY,
    WATER_DENSITY,
    DEBRIS_DENSITY,
    DYNAMIC_VISCOSITY_FLUVIAL,
    TETA,
    EVAPOTRANSPIRATION_RATE,
    PRECIPITATION_RATE,
    FRICTION_FACTOR,
    DYNAMIC_VISCOSITY_DEBRIS,
    FLUVIAL_EROSION_EXPONENT,
    DEBRIS_SURFACE_YIELF_STRESS,
    FLUVIAL_SUSPENSION_COEFFICIENT,
    FRICTION_DEPTH_FLOOR,
    DEBRIS_DEPOSITION_RATE,
    DEBRIS_SUSPENSION_RATE,
    FLUVIAL_DEPOSITION_COEFFICIENT,
} from "./constants.js";

export function createTerrainSim(initialParams) {
    const N = VERTEX_COUNT;
    const N2 = N * N;

    //* buffers
    const zBuf = instancedArray(N2, "float");
    
    const upBuf = instancedArray(N2, "float");
    const rBuf = instancedArray(N2, "vec4");         // ef, df, ed, dd
    const elBuf = instancedArray(N2, "float");       // landslide rate
    
    const rainBuf = instancedArray(N2, "float");
    const vBuf = instancedArray(N2, "vec4");         // vfX, vfY, vdX, vdY
    const hBuf = instancedArray(N2, "vec4");         // hf, hs, hd
    const gradBuf = instancedArray(N2, "vec2");
    const srcBuf = instancedArray(N2, "float");
    const decBuf = instancedArray(N2, "float");
    const accBuf = instancedArray(N2, "int").toAtomic();
    const maxSBuf = instancedArray(1, "uint").toAtomic();

    const uDebugMode = uniform(0);
    const uDebugScale = uniform(1.0);

    //* uniforms
    const uSeed = uniform(0, "uint");
    const uTanTheta = uniform(Math.tan((TETA * Math.PI) / 180));
    const uKlEff = uniform(FLUVIAL_SUSPENSION_COEFFICIENT * DEBRIS_DENSITY * GRAVITY);
    const uGravity = uniform(GRAVITY);
    const uWaterDensity = uniform(WATER_DENSITY);
    const uDeDensity = uniform(DEBRIS_DENSITY);
    const uFd = uniform(FRICTION_FACTOR);
    const uMuD = uniform(DYNAMIC_VISCOSITY_DEBRIS);
    const uNuF = uniform(DYNAMIC_VISCOSITY_FLUVIAL / (WATER_DENSITY * DX * DX));
    const uNuD = uniform(DYNAMIC_VISCOSITY_DEBRIS / (DEBRIS_DENSITY * DX * DX));
    const uA = uniform(FLUVIAL_EROSION_EXPONENT);
    const uKFluvial = uniform(FLUVIAL_SUSPENSION_COEFFICIENT);
    const uKe = uniform(EVAPOTRANSPIRATION_RATE);
    const uPMax = uniform(PRECIPITATION_RATE);
    const uHFloor = uniform(FRICTION_DEPTH_FLOOR);
    const uKdf = uniform(FLUVIAL_DEPOSITION_COEFFICIENT);
    const uDfFloor = uniform(1e-4);
    const uDfGate = uniform(1e-5);
    const uTauY = uniform(DEBRIS_SURFACE_YIELF_STRESS);
    const uKd = uniform(DEBRIS_SUSPENSION_RATE);
    const uKdd = uniform(DEBRIS_DEPOSITION_RATE);
    let useMomentum = true;

    const syncUniforms = (params) => {
        if (!params) return;
        useMomentum = Boolean(params.momentumConservation);
        uTanTheta.value = Math.tan((params.angleRepose * Math.PI) / 180);
        uKlEff.value = params.kLandslide * params.debrisDensity * params.gravity;
        uGravity.value = params.gravity;
        uWaterDensity.value = params.waterDensity;
        uFd.value = params.fD;
        uNuF.value = (params.muF) / (params.waterDensity * DX * DX);
        uA.value = params.a;
        uKFluvial.value = params.kFluvial;
        uKe.value = params.kE;
        uHFloor.value = params.hFloor;
        uPMax.value = params.pMax;
        uKdf.value = params.kDf;
        uDeDensity.value = params.debrisDensity;
        uKdd.value = params.kDd;
        uKd.value = params.kD;
    }
    syncUniforms(initialParams);

    //* helpers
    const pick = (v, ch) => [v.x, v.y, v.z, v.w][ch];

    const viridis = (t) => {
        const c0 = vec3(0.08, 0.04, 0.20);
        const c1 = vec3(0.17, 0.36, 0.56);
        const c2 = vec3(0.13, 0.57, 0.55);
        const c3 = vec3(0.37, 0.79, 0.38);
        const c4 = vec3(0.99, 0.91, 0.15);

        const s1 = mix(c0, c1, t.mul(4).clamp(0, 1));
        const s2 = mix(s1, c2, t.sub(0.25).mul(4).clamp(0, 1));
        const s3 = mix(s2, c3, t.sub(0.50).mul(4).clamp(0, 1));
        return mix(s3, c4, t.sub(0.75).mul(4).clamp(0, 1));
    };

    const cellKernel = (body) => 
        Fn(() => { If(instanceIndex.lessThan(N2), body); })().compute(N2);

    const interiorKernel = (body) =>
        cellKernel(() => {
            const cx = instanceIndex.mod(N);
            const cy = instanceIndex.div(N);
            If(
                cx.greaterThan(0)
                    .and(cy.greaterThan(0))
                    .and(cx.lessThan(N - 1))
                    .and(cy.lessThan(N - 1)), 
                body);
        });

    // Godunov
    const downhillGradAt = (i) => {
        const zc = zBuf.element(i);
        const a = zc.sub(zBuf.element(i.sub(1))).div(DX).max(0);
        const b = zBuf.element(i.add(1)).sub(zc).div(DX).min(0);
        const c = zc.sub(zBuf.element(i.sub(N))).div(DX).max(0);
        const d = zBuf.element(i.add(N)).sub(zc).div(DX).min(0);

        const gx = select(a.abs().greaterThanEqual(b.abs()), a, b);
        const gy = select(c.abs().greaterThanEqual(d.abs()), c, d);
        const slope = a.mul(a).add(b.mul(b)).add(c.mul(c)).add(d.mul(d)).sqrt();

        return { gx, gy, slope };
    }

    const bil = (buf, gx, gy) => {
        const x0f = gx.max(0).floor().min(N - 2);
        const y0f = gy.max(0).floor().min(N - 2);
        const fx = gx.sub(x0f);
        const fy = gy.sub(y0f);
        const i00 = uint(y0f).mul(N).add(uint(x0f));
        const top = mix(buf.element(i00), buf.element(i00.add(1)), fx);
        const bottom = mix(buf.element(i00.add(N)), buf.element(i00.add(N + 1)), fx);
        return mix(top, bottom, fy);
    }

    const dynamicFixedScale = () => {
        const maxSource = max(
            uintBitsToFloat(atomicLoad(maxSBuf.element(0))),
            float(1e-12)
        );
        return float(FIXED_ONE).div(maxSource.mul(DOMAIN_M * DOMAIN_M * PARTICLE_COUNT));
    };

    const debrisStressAt = (idx, hd, vdMag) => {
        const hVisc = max(hd, uHFloor);
        const viscous = uMuD.mul(vdMag).div(hVisc);
        const coulomb = uGravity.mul(uDeDensity).mul(hd).mul(uTanTheta);
        return uTauY.add(viscous).add(coulomb);
    };

    const fluxSpeedOf = (i, vchX, vchY, minFlux) => {
        const v = vBuf.element(i);
        return max(pick(v, vchX).abs().add(pick(v, vchY).abs()), minFlux);
    };
    const phiNewOf = (i, vchX, vchY, minFlux, scale) => atomicLoad(accBuf.element(i))
        .toFloat().div(scale).div(fluxSpeedOf(i, vchX, vchY, minFlux).mul(PARTICLE_COUNT * DX));
    const filtered = (phiNew, old) => float(BETA_FILTER).mul(phiNew).add(float(1 - BETA_FILTER).mul(old));

    //* kernels
    const kGrad = interiorKernel(() => {
        const i = instanceIndex;
        const zc = zBuf.element(i);
        const a = zc.sub(zBuf.element(i.sub(1))).div(DX).max(0);
        const b = zBuf.element(i.add(1)).sub(zc).div(DX).min(0);
        const c = zc.sub(zBuf.element(i.sub(N))).div(DX).max(0);
        const d = zBuf.element(i.add(N)).sub(zc).div(DX).min(0);
        const gx = select(a.abs().greaterThanEqual(b.abs()), a, b);
        const gy = select(c.abs().greaterThanEqual(d.abs()), c, d);
        gradBuf.element(i).assign(vec2(gx, gy));
    });

    const kFluvDecay = interiorKernel(() => {
        const i = instanceIndex;
        const g = gradBuf.element(i);
        const S = sqrt(g.x.mul(g.x).add(g.y.mul(g.y)));
        const h = hBuf.element(i);
        const hEff = max(h.x, uHFloor);
        const vEq = sqrt(uGravity.mul(hEff).mul(S).mul(8).div(max(uFd, 1e-3)));
        const v = vBuf.element(i).toVar();
        const vfMag = sqrt(v.x.mul(v.x).add(v.y.mul(v.y)));
        const vDrag = max(max(vfMag, vEq), 0.05);
    
        decBuf.element(i).assign(uNuF.mul(4).add(uFd.mul(vDrag).div(hEff.mul(8))));
    
        If(vfMag.lessThan(1e-4).and(S.greaterThan(1e-6)), () => {
          const sp = max(vEq, 0.1);
          vBuf.element(i).assign(vec4(g.x.negate().div(S).mul(sp), g.y.negate().div(S).mul(sp), v.z, v.w));
        });
    });

    const kDebrisDecay = interiorKernel(() => {
        const i = instanceIndex;
        const g = gradBuf.element(i);
        const S = sqrt(g.x.mul(g.x).add(g.y.mul(g.y)));
        const h = hBuf.element(i);
        const hasDebris = h.z.greaterThan(1e-8).or(elBuf.element(i).greaterThan(0));
        const v = vBuf.element(i).toVar();

        If(hasDebris, () => {
            const hEff = max(h.z, 0.05);
            const vEq = sqrt(uGravity.mul(hEff).mul(S));
            const vdMag = sqrt(v.z.mul(v.z).add(v.w.mul(v.w)));
            const vDrag = max(max(vdMag, vEq), 0.1);
            const tauD = uTauY
                .add(uDeDensity.mul(uGravity).mul(hEff).mul(uTanTheta))
                .add(uMuD.mul(vDrag.div(hEff)));
            decBuf.element(i).assign(uNuD.mul(4).add(tauD.div(uDeDensity.mul(hEff).mul(vDrag))));

            If(vdMag.lessThan(1e-4).and(S.greaterThan(1e-6)), () => {
                const sp = max(vEq, 0.1);
                vBuf.element(i).assign(vec4(v.x, v.y, g.x.negate().div(S).mul(sp), g.y.negate().div(S).mul(sp)));
            });
        }).Else(() => {
            decBuf.element(i).assign(10.0);
        });
    });

    const kFluvVel = interiorKernel(() => {
        const idx = instanceIndex;
        const { gx, gy, slope } = downhillGradAt(idx);
        const v = vBuf.element(idx);
        If(slope.greaterThan(1e-6), () => {
            const hEff = max(hBuf.element(idx).x, uHFloor);
            const vEq = sqrt(uGravity.mul(hEff).mul(8).mul(slope).div(uFd.max(1e-3)));
            vBuf.element(idx).assign(vec4(
                gx.negate().div(slope).mul(vEq),
                gy.negate().div(slope).mul(vEq),
                v.z,
                v.w
            ));
        }).Else(() => {
            vBuf.element(idx).assign(vec4(0, 0, v.z, v.w));
        });
    });

    const kDebrisVel = interiorKernel(() => {
        const idx = instanceIndex;
        const { gx, gy, slope } = downhillGradAt(idx);
        const h = hBuf.element(idx);
        const v = vBuf.element(idx);
        const hasDebris = h.z.greaterThan(1e-8).or(elBuf.element(idx).greaterThan(0));
        If(hasDebris.and(slope.greaterThan(1e-6)), () => {
            const hEff = max(h.z, 0.05);
            const vEq = sqrt(uGravity.mul(hEff).mul(slope));
            vBuf.element(idx).assign(vec4(
                v.x,
                v.y,
                gx.negate().div(slope).mul(vEq),
                gy.negate().div(slope).mul(vEq)
            ));
        }).Else(() => {
            vBuf.element(idx).assign(vec4(v.x, v.y, 0, 0));
        });
    });

    const makeSrcVel = ({ vch, gcomp, nu, debris }) => interiorKernel(() => {
        const i = instanceIndex;
        const g = gradBuf.element(i);
        const gc = gcomp === 0 ? g.x : g.y;
        const nb = pick(vBuf.element(i.sub(1)), vch)
        .add(pick(vBuf.element(i.add(1)), vch))
        .add(pick(vBuf.element(i.sub(N)), vch))
        .add(pick(vBuf.element(i.add(N)), vch));
        let force = uGravity.negate().mul(gc);
        if (debris) {
            const isAct = hBuf.element(i).z.greaterThan(1e-8).or(elBuf.element(i).greaterThan(0));
            force = select(isAct, force, float(0));
        }
        srcBuf.element(i).assign(force.add(nu.mul(nb)));
    });

    const kExtrap = Fn(() => {
        const k = instanceIndex.add(1);
        If(k.lessThan(N - 1), () => {
        vBuf.element(k).assign(vBuf.element(k.add(N))); // top row
        vBuf.element(k.add((N - 1) * N)).assign(vBuf.element(k.add((N - 2) * N))); // bottom row
        vBuf.element(k.mul(N)).assign(vBuf.element(k.mul(N).add(1))); // left col
        vBuf.element(k.mul(N).add(N - 1)).assign(vBuf.element(k.mul(N).add(N - 2))); // right col
        });
    })().compute(N - 2);
    
    const kPrepHf = cellKernel(() => {
        const idx = instanceIndex;
        srcBuf.element(idx).assign(rainBuf.element(idx).mul(uPMax).div(SECONDS_PER_YEAR));
        decBuf.element(idx).assign(uKe);
    });

    const kPrepHd = cellKernel(() => {
        const i = instanceIndex;
        srcBuf.element(i).assign(elBuf.element(i).add(rBuf.element(i).z).div(SECONDS_PER_YEAR));
        decBuf.element(i).assign(rBuf.element(i).w.div(SECONDS_PER_YEAR));
    });

    const kPrepHs = cellKernel(() => {
        const i = instanceIndex;
        const hf = hBuf.element(i).x;
        srcBuf.element(i).assign(rBuf.element(i).x.div(SECONDS_PER_YEAR));
        decBuf.element(i).assign(
            select(hf.greaterThan(uDfGate), uKdf.div(SECONDS_PER_YEAR).div(max(hf, uDfFloor)), float(0))
        );
    });

    const kClearAcc = cellKernel(() => {
        atomicStore(accBuf.element(instanceIndex), int(0));
    });

    const kClearMaxS = Fn(() => {
        atomicStore(maxSBuf.element(0), uint(0));
    })().compute(1);

    const kFindMaxS = Fn(() => {
        const row = instanceIndex;
        const m = float(0).toVar();
        Loop({ start: uint(0), end: uint(N), type: "uint", condition: "<" }, ({ i }) => {
            m.assign(max(m, srcBuf.element(row.mul(N).add(i)).abs()));
        });
        atomicMax(maxSBuf.element(0), floatBitsToUint(m));
    })().compute(N);

    const makeAccum = (vchX, vchY) => Fn(() => {
        const p = instanceIndex;
        const scale = dynamicFixedScale();
        let gx = hash(p.add(uSeed)).mul(N - 1).toVar();
        let gy = hash(p.add(uSeed).add(uint(0x68e31da4))).mul(N - 1).toVar();

        const s0 = bil(srcBuf, gx, gy);
        If(s0.abs().greaterThanEqual(1e-18), () => {
            const sHat = s0.mul(DOMAIN_M * DOMAIN_M).toVar();
            const m = float(1).toVar();
            const prev1 = uint(0xffffffff).toVar();
            const prev2 = uint(0xffffffff).toVar();

            Loop({ start: uint(0), end: uint(N), type: "uint", condition: "<" }, () => {
                If(gx.lessThan(0).or(gx.greaterThan(N - 1)).or(gy.lessThan(0)).or(gy.greaterThan(N - 1)).or(m.lessThan(1e-4)), () => {
                    Break();
                });

                const vv = bil(vBuf, gx, gy);
                const vx = pick(vv, vchX);
                const vy = pick(vv, vchY);
                const speed = sqrt(vx.mul(vx).add(vy.mul(vy)));
                If(speed.lessThan(1e-5), () => { Break(); });
                const R = max(bil(decBuf, gx, gy), 0);
                const tau = R.mul(DX).div(speed);
                const w = select(
                    tau.greaterThan(1e-4),
                    float(1).sub(exp(tau.negate())).div(tau),
                    float(1).sub(tau.mul(0.5))
                );

                const cx = gx.round().clamp(0, N - 1);
                const cy = gy.round().clamp(0, N - 1);
                const cell = uint(cy).mul(N).add(uint(cx));
                If(cell.notEqual(prev1).and(cell.notEqual(prev2)), () => {
                    const c = sHat.mul(m).mul(w).mul(scale);
                    atomicAdd(accBuf.element(cell), int(c));
                });
                prev2.assign(prev1);
                prev1.assign(cell);

                m.mulAssign(exp(tau.negate()));
                gx.addAssign(vx.div(speed));
                gy.addAssign(vy.div(speed));
            });
        });
    })().compute(PARTICLE_COUNT);

    const makeResolveVel = (outCh, vchX, vchY, minFlux) => interiorKernel(() => {
        const i = instanceIndex;
        const scale = dynamicFixedScale();
        const v = vBuf.element(i).toVar();
        const comps = [v.x, v.y, v.z, v.w];
        comps[outCh] = filtered(phiNewOf(i, vchX, vchY, minFlux, scale), comps[outCh]);
        vBuf.element(i).assign(vec4(...comps));
    });

    const makeResolveScalar = (outCh, vchX, vchY, minFlux) => interiorKernel(() => {
        const i = instanceIndex;
        const scale = dynamicFixedScale();
        const h = hBuf.element(i).toVar();
        const comps = [h.x, h.y, h.z, h.w];
        comps[outCh] = filtered(phiNewOf(i, vchX, vchY, minFlux, scale), comps[outCh]);
        hBuf.element(i).assign(vec4(...comps));
    });

    const kStep = interiorKernel(() => {
        const idx = instanceIndex;

        const { gx, gy, slope } = downhillGradAt(idx);
        const v = vBuf.element(idx)
        const vfMag = v.x.mul(v.x).add(v.y.mul(v.y));
        const tauF = uFd.mul(uWaterDensity).mul(vfMag).mul(0.125);
        
        const h = hBuf.element(idx);
        const hd = h.z;

        const vdMag = sqrt(v.z.mul(v.z).add(v.w.mul(v.w)));

        const excessSlope = max(slope.sub(uTanTheta), 0);
        const el = uKlEff.mul(excessSlope);
        const ef = uKFluvial.mul(tauF.pow(uA));

        const hasD = hd.greaterThan(1e-8);
        const vdSafe = max(vdMag, 0.1);
        const tauD = debrisStressAt(idx, hd, vdSafe);
        const basalShear = uDeDensity.mul(uGravity).mul(hd).mul(slope);

        const ed = select(hasD,
            uKd.mul(max(basalShear.sub(tauD), 0)).div(uDeDensity.mul(vdSafe)),
            float(0));
        const ddRaw = uKdd.mul(max(tauD.sub(basalShear), 0)).div(uDeDensity.mul(vdSafe))
        const df = select(h.x.greaterThan(uDfGate), uKdf.mul(h.y.div(max(h.x, uDfFloor))), float(0));

        const Rd = select(hasD, min(ddRaw.div(hd), float(1 / DT)), float(0));

        const rateDebrisErosion = min(ed.mul(DT), float(0.25 * DX));
        const rateDebrisDeposition = Rd.mul(hd).mul(DT);
        const rateSedimentDeposition = min(df.mul(DT), float(0.25 * DX));

        const rateFluvial = min(ef.mul(DT), float(0.25 * DX));
        const rateLandslide = min(el.mul(DT), float(0.25 * DX).mul(excessSlope));

        elBuf.element(idx).assign(rateLandslide.div(DT));
        rBuf.element(idx).assign(vec4(rateFluvial.div(DT), rateSedimentDeposition.div(DT), rateDebrisErosion.div(DT), Rd));  
        
        zBuf.element(idx).addAssign(upBuf.element(idx).mul(DT).sub(rateLandslide).sub(rateFluvial).sub(rateDebrisErosion).add(rateDebrisDeposition).add(rateSedimentDeposition));
    });

    const kReset = interiorKernel(() => {
        const idx = instanceIndex;
        zBuf.element(idx).assign(0);
        hBuf.element(idx).assign(0);
        rBuf.element(idx).assign(vec4(0,0,0,0));
        elBuf.element(idx).assign(0);
        vBuf.element(idx).assign(vec4(0,0,0,0));
        gradBuf.element(idx).assign(vec2(0, 0));
    });

    const transport = (kernels) => {
        return [
            kClearAcc, 
            kClearMaxS,
            kFindMaxS,
            ...kernels,
        ];
    };

    //* materials
    const createMaterial = ({wireframe = false} = {}) => {
        const material = new THREE.MeshStandardNodeMaterial({
            roughness: 0.9,
            metalness: 0.0,
            color: new THREE.Color(0.6, 0.8, 0.5),
            wireframe: wireframe,
        });

        material.positionNode = positionLocal.add(
            vec3(0, zBuf.element(vertexIndex).mul(VIS), 0)
        );

        const localNormal = Fn(() => {
            const vi = vertexIndex;
            const cx = vi.mod(N);
            const cy = vi.div(N);

            // neighbors
            const xl = select(cx.greaterThan(0), vi.sub(1), vi); // left
            const xr = select(cx.lessThan(N - 1), vi.add(1), vi); // right
            const yu = select(cy.greaterThan(0), vi.sub(N), vi); // up
            const yd = select(cy.lessThan(N - 1), vi.add(N), vi); // down

            // partial derivatives
            const dzdx = zBuf.element(xr).sub(zBuf.element(xl)).div(float(xr.sub(xl)).mul(DX));
            const dzdy = zBuf.element(yd).sub(zBuf.element(yu)).div(float(yd.sub(yu)).div(N).mul(DX));
            return vec3(dzdx.negate(), 1, dzdy.negate()).normalize();
        })();

        material.normalNode = transformNormalToView(varying(localNormal));

        const riverColor = Fn(() => {
            const hf = hBuf.element(vertexIndex).x;
            const alpha = float(0.9).mul(float(1).sub(exp(hf.negate().div(3e-4))));
            const rock = vec3(0.78, 0.64, 0.48);
            const water = vec3(0.15, 0.45, 0.78);
            return mix(rock, water, alpha);
        })();
        material.colorNode = varying(riverColor);

        return material;
    };

    const createDebugMaterial = () => {
        const mat = new THREE.MeshBasicNodeMaterial();

        mat.colorNode = Fn(() => {
            const cx = uint(uv().x.mul(N - 1).round()).clamp(0, N - 1);
            const cy = uint(float(1).sub(uv().y).mul(N - 1).round()).clamp(0, N - 1);
            const idx = cy.mul(N).add(cx);

            const h = hBuf.element(idx);
            const r = rBuf.element(idx);
            const el = elBuf.element(idx);
            const dd = r.w.mul(h.z);

            const netRate = r.y.add(dd).sub(r.x).sub(r.z).sub(el);

            const rawVal = select(uDebugMode.lessThan(1.5), r.x,
                select(uDebugMode.lessThan(2.5), r.y, 
                select(uDebugMode.lessThan(3.5), r.z,
                select(uDebugMode.lessThan(4.5), dd,
                select(uDebugMode.lessThan(5.5), el,
                    netRate
                )))));

            const scale = uDebugScale.max(1e-12);
            const t = float(1).sub(exp(rawVal.max(0).negate().div(scale)));
            const scalarColor = viridis(t);

            const base = vec3(0.08, 0.04, 0.20);
            const tPos = float(1).sub(exp(netRate.max(0).negate().div(scale)));
            const tNeg = float(1).sub(exp(netRate.min(0).div(scale)));
            const netColor = base
                .add(vec3(0.15, 0.75, 0.95).sub(base).mul(tPos))
                .add(vec3(0.98, 0.30, 0.15).sub(base).mul(tNeg));

            return select(uDebugMode.greaterThan(5.5), netColor, scalarColor);
        })();

        return mat;
    };

    const kSrcFx = makeSrcVel({ vch: 0, gcomp: 0, nu: uNuF, debris: false });
    const kSrcFy = makeSrcVel({ vch: 1, gcomp: 1, nu: uNuF, debris: false });
    const kSrcDx = makeSrcVel({ vch: 2, gcomp: 0, nu: uNuD, debris: true });
    const kSrcDy = makeSrcVel({ vch: 3, gcomp: 1, nu: uNuD, debris: true });

    const kAccumWater  = makeAccum(0, 1);
    const kAccumDebris = makeAccum(2, 3);

    const kResolveVx   = makeResolveVel(0, 0, 1, 0.1);
    const kResolveVy   = makeResolveVel(1, 0, 1, 0.1);
    const kResolveVdx  = makeResolveVel(2, 2, 3, 0.1);
    const kResolveVdy  = makeResolveVel(3, 2, 3, 0.1);

    const kResolveHf = makeResolveScalar(0, 0, 1, 0.05);
    const kResolveHd = makeResolveScalar(2, 2, 3, 0.05);
    const kResolveHs = makeResolveScalar(1, 0, 1, 0.05);

    const mapBuffers = { uplift: upBuf, rainfall: rainBuf };

    return {
        arrays: {
            uplift: upBuf.value.array,
            rainfall: rainBuf.value.array,
        },
        markDirty: (name) => {
            if (mapBuffers[name]) mapBuffers[name].value.needsUpdate = true;
        },
        syncUniforms: (params) => {
            syncUniforms(params);
        },
        createMaterial,
        createDebugMaterial,
        setDebugView(mode, scale) {
            uDebugMode.value = mode;
            uDebugScale.value = scale;
        },
        step(renderer) {
            const nextSeed = () => {
                uSeed.value = (Math.random() * 0xffffffff) >>> 0;
            };
            nextSeed();
            if (useMomentum) {
                // mc for water/debris momentum conservation
                renderer.compute([kGrad, kFluvDecay, kExtrap]);
                renderer.compute([kSrcFx, ...transport([kAccumWater, kResolveVx])]);
                renderer.compute([kSrcFy, ...transport([kAccumWater, kResolveVy]), kExtrap]);

                renderer.compute([kDebrisDecay, kExtrap]);
                renderer.compute([kSrcDx, ...transport([kAccumDebris, kResolveVdx])]);
                renderer.compute([kSrcDy, ...transport([kAccumDebris, kResolveVdy]), kExtrap]);
            } else {
                renderer.compute([kFluvVel, kDebrisVel, kExtrap]);
            }

            // mc for water/debris thickness calculation
            renderer.compute([kPrepHf, ...transport([kAccumWater, kResolveHf])]);
            renderer.compute([kPrepHd, ...transport([kAccumDebris, kResolveHd])]);
            renderer.compute([kPrepHs, ...transport([kAccumWater, kResolveHs])]);
            
            // calculating rates and updating height
            renderer.compute(kStep);
        },
        reset(renderer) {
            renderer.compute(kReset);
        },
    };
}