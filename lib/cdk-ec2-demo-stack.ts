import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as fs from 'fs';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class CdkEc2DemoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const vpc = new ec2.Vpc(this, 'MyVPC', {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        {
          name: 'public',
          subnetType: ec2.SubnetType.PUBLIC,
        },
      ],
    });


    const securityGroup = new ec2.SecurityGroup(this, 'MySG', {
      vpc,
      allowAllOutbound: true,
    });
    securityGroup.addIngressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(22), 'Allow SSH Access');
    securityGroup.addIngressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(80), 'Allow HTTP Access');

    const keyPair = ec2.KeyPair.fromKeyPairName(
      this,
      'MyKeyPair',
      'trail-e2'
    );


    const instance = new ec2.Instance(this, 'MyEC2', {
      vpc,
      instanceType: ec2.InstanceType.of(
        ec2.InstanceClass.T3,
        ec2.InstanceSize.MICRO
      ),
      machineImage: ec2.MachineImage.latestAmazonLinux2(),
      securityGroup,
      vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
      keyPair: keyPair,
    });

    // instance.addUserData(
    //   'yum install -y httpd',
    //   'systemctl start httpd',
    //   'systemctl enable httpd',
    //   'echo "Hello from AWS CDK" > /var/www/html/index.html'
    // );

    instance.addUserData(
      fs.readFileSync('userdata.sh', 'utf8')
    );

    cdk.Tags.of(instance).add('UserDataVersion', 'v2');

    new cdk.CfnOutput(this, 'EC2PublicIP', {
      value: instance.instancePublicIp,
    });
  }
}
